(function (global) {
  'use strict';

  var YigYik = (global.YigYik = global.YigYik || {});
  var CONFIG = YigYik.CONFIG;

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function createEngineController(callbacks) {
    var Matter = global.Matter;
    if (!Matter) {
      throw new Error('Matter.js yuklenemedi.');
    }

    var Engine = Matter.Engine;
    var World = Matter.World;
    var Bodies = Matter.Bodies;
    var Body = Matter.Body;
    var Events = Matter.Events;

    var cb = callbacks || {};
    var pCfg = CONFIG.physics;

    var engine = Engine.create({
      positionIterations: 6,
      velocityIterations: 4
    });
    engine.gravity.y = pCfg.gravity;
    engine.gravity.x = 0;

    // Swaying wooden platform body
    var platform = Bodies.rectangle(
      pCfg.platformPivotX,
      pCfg.platformPivotY,
      pCfg.platformWidth,
      pCfg.platformHeight,
      {
        isStatic: true,
        label: 'platform',
        friction: 0.85,
        frictionStatic: 1.0,
        restitution: 0.08,
        chamfer: { radius: 8 }
      }
    );
    World.add(engine.world, platform);

    var items = [];
    var bodyMap = Object.create(null);
    var nextEntryId = 1;
    var swayPhase = 0;
    var currentWeightTilt = 0;
    var lastImpactSoundMs = 0;

    function buildPart(part, item, opts) {
      var hw = item.width * 0.5;
      var hh = item.height * 0.5;
      var partOpts = {
        density: opts.density,
        friction: opts.friction,
        frictionStatic: opts.frictionStatic,
        frictionAir: opts.frictionAir,
        restitution: opts.restitution
      };

      if (part.type === 'circle') {
        return Bodies.circle(part.cx - hw, part.cy - hh, part.r, partOpts);
      }

      var cx = part.x + part.w * 0.5 - hw;
      var cy = part.y + part.h * 0.5 - hh;
      var rad = clamp(part.chamfer || 0, 0, Math.min(part.w, part.h) * 0.45);
      if (rad >= 1) {
        partOpts.chamfer = { radius: rad };
      }
      var rectBody = Bodies.rectangle(cx, cy, part.w, part.h, partOpts);
      if (part.angle) {
        Body.rotate(rectBody, part.angle);
      }
      return rectBody;
    }

    function applyBodyMaterial(body, friction, frictionStatic, restitution) {
      if (!body) return;
      body.friction = friction;
      body.frictionStatic = frictionStatic;
      body.restitution = restitution;
      if (body.parts && body.parts.length > 1) {
        for (var p = 0; p < body.parts.length; p++) {
          body.parts[p].friction = friction;
          body.parts[p].frictionStatic = frictionStatic;
          body.parts[p].restitution = restitution;
        }
      }
    }

    function spawnItem(item, x, y, angle, meta) {
      var m = meta || {};
      var phys = item.physics;
      var scale = clamp(m.scale || 1, 0.55, 1.8);
      var densityMul = m.isHeavySabotage ? 1.85 : 1.0;
      var frictionMul = m.slippery ? 0.38 : 1.0;

      var opts = {
        density: phys.density * densityMul,
        friction: clamp(phys.friction * frictionMul, 0.03, 1.0),
        frictionStatic: clamp((phys.frictionStatic || phys.friction) * frictionMul, 0.04, 1.2),
        frictionAir: phys.frictionAir || 0.012,
        restitution: phys.restitution
      };

      var hb = item.hitbox;
      var body;

      if (hb.type === 'compound') {
        var parts = [];
        for (var i = 0; i < hb.parts.length; i++) {
          parts.push(buildPart(hb.parts[i], item, opts));
        }
        body = Body.create({
          parts: parts,
          friction: opts.friction,
          frictionStatic: opts.frictionStatic,
          frictionAir: opts.frictionAir,
          restitution: opts.restitution
        });
      } else {
        body = buildPart(hb, item, opts);
      }

      // Compute center-of-mass offset in unscaled sprite space before Body.scale
      var spriteOffsetX = -body.position.x;
      var spriteOffsetY = -body.position.y;

      if (scale !== 1) {
        Body.scale(body, scale, scale);
      }

      Body.setPosition(body, { x: x, y: y });
      if (angle) {
        Body.setAngle(body, angle);
      }

      var entry = {
        uid: nextEntryId++,
        item: item,
        body: body,
        spriteOffsetX: spriteOffsetX,
        spriteOffsetY: spriteOffsetY,
        scale: scale,
        baseFriction: opts.friction,
        baseFrictionStatic: opts.frictionStatic,
        baseRestitution: opts.restitution,
        viewerName: m.viewerName || '',
        viewerPlatform: m.viewerPlatform || '',
        isHeavySabotage: !!m.isHeavySabotage,
        hasLanded: false,
        dizzyUntil: 0,
        fellOff: false
      };

      bodyMap[body.id] = entry;
      if (body.parts && body.parts.length > 1) {
        for (var p = 0; p < body.parts.length; p++) {
          bodyMap[body.parts[p].id] = entry;
        }
      }

      items.push(entry);
      World.add(engine.world, body);
      return entry;
    }

    Events.on(engine, 'collisionStart', function (event) {
      var pairs = event.pairs;
      var now = performance.now();

      for (var i = 0; i < pairs.length; i++) {
        var pair = pairs[i];
        var aParent = pair.bodyA.parent || pair.bodyA;
        var bParent = pair.bodyB.parent || pair.bodyB;
        var entryA = bodyMap[aParent.id];
        var entryB = bodyMap[bParent.id];

        var relVx = (aParent.velocity ? aParent.velocity.x : 0) - (bParent.velocity ? bParent.velocity.x : 0);
        var relVy = (aParent.velocity ? aParent.velocity.y : 0) - (bParent.velocity ? bParent.velocity.y : 0);
        var impactSpeed = Math.hypot(relVx, relVy);

        var contactX = aParent.position.x;
        var contactY = aParent.position.y;
        if (pair.collision && pair.collision.supports && pair.collision.supports.length > 0) {
          contactX = pair.collision.supports[0].x;
          contactY = pair.collision.supports[0].y;
        }

        if (entryA && !entryA.hasLanded) {
          entryA.hasLanded = true;
        }
        if (entryB && !entryB.hasLanded) {
          entryB.hasLanded = true;
        }

        if (impactSpeed > 5.8) {
          if (entryA) entryA.dizzyUntil = now + 1100;
          if (entryB) entryB.dizzyUntil = now + 1100;
        }

        if (impactSpeed > 1.7 && now - lastImpactSoundMs > 70) {
          lastImpactSoundMs = now;
          var primary = entryA || entryB;
          if (primary && cb.onImpact) {
            cb.onImpact(primary, impactSpeed, contactX, contactY);
          }
        }
      }
    });

    function step(fixedDtMs, env) {
      var e = env || {};
      var dtSec = fixedDtMs / 1000;
      var swayAmpMul = e.swayMul || 1.0;
      var swaySpdMul = e.swaySpeedMul || 1.0;

      if (typeof e.gravity === 'number' && e.gravity > 0) {
        engine.gravity.y = e.gravity;
      }

      // Platform material adjusts for ice, shield, slippery, and trampoline states
      if (e.iceActive) {
        platform.friction = 0.05;
        platform.frictionStatic = 0.07;
      } else if (e.shieldActive) {
        platform.friction = 1.0;
        platform.frictionStatic = 1.25;
      } else if (e.slippery) {
        platform.friction = 0.34;
        platform.frictionStatic = 0.42;
      } else {
        platform.friction = 0.85;
        platform.frictionStatic = 1.0;
      }
      platform.restitution = e.bouncyActive ? 0.78 : 0.08;

      // Compute subtle weight imbalance from resting items
      var torqueSum = 0;
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var b = it.body;
        if (it.hasLanded && b.position.y < pCfg.platformPivotY + 25) {
          var dx = (b.position.x - pCfg.platformPivotX) / (pCfg.platformWidth * 0.5);
          torqueSum += clamp(dx, -1.3, 1.3) * Math.min(b.mass, 12);
        }
      }
      var weightTiltMul = e.weightTiltMul || 1.0;
      var targetWeightTilt = clamp(torqueSum * 0.0042 * weightTiltMul, -0.11, 0.11);
      currentWeightTilt += (targetWeightTilt - currentWeightTilt) * Math.min(1, dtSec * 3.5);

      swayPhase += dtSec * pCfg.platformSwaySpeed * swaySpdMul;
      var quakeAngle = e.quakeAmp ? Math.sin(swayPhase * 19) * e.quakeAmp : 0;
      var quakeX = e.quakeAmp ? Math.cos(swayPhase * 23) * (e.quakeAmp * 70) : 0;

      var oldX = platform.position.x;
      var oldY = platform.position.y;
      var oldAngle = platform.angle;

      var newX = pCfg.platformPivotX + quakeX;
      var newY = pCfg.platformPivotY;
      var newAngle = clamp(
        Math.sin(swayPhase) * (pCfg.platformSwayAmp * swayAmpMul) + currentWeightTilt + quakeAngle,
        -pCfg.platformMaxTilt,
        pCfg.platformMaxTilt
      );

      Body.setVelocity(platform, { x: newX - oldX, y: newY - oldY });
      Body.setAngularVelocity(platform, newAngle - oldAngle);
      Body.setPosition(platform, { x: newX, y: newY });
      Body.setAngle(platform, newAngle);

      // Sync dynamic materials, balloon lift & wind force per step
      var windX = e.windForce || 0;
      for (var j = 0; j < items.length; j++) {
        var entry = items[j];
        var body = entry.body;

        var f = e.iceActive
          ? 0.05
          : e.shieldActive
            ? Math.min(1.0, entry.baseFriction * 1.25)
            : entry.baseFriction;
        var fs = e.iceActive
          ? 0.07
          : e.shieldActive
            ? Math.min(1.3, entry.baseFrictionStatic * 1.25)
            : entry.baseFrictionStatic;
        var r = e.bouncyActive ? Math.max(entry.baseRestitution, 0.72) : entry.baseRestitution;
        applyBodyMaterial(body, f, fs, r);

        if (entry.item.physics.upwardForce) {
          Body.applyForce(body, body.position, {
            x: 0,
            y: -entry.item.physics.upwardForce * body.mass
          });
        }

        if (windX !== 0) {
          // Lighter items catch more wind
          var windScale = entry.hasLanded ? 0.25 : 1.0;
          Body.applyForce(body, body.position, {
            x: windX * windScale * Math.max(0.4, Math.min(body.mass, 3.5)) * 0.00028,
            y: 0
          });
        }
      }

      Engine.update(engine, fixedDtMs);

      // Detect items that fell off screen
      for (var k = items.length - 1; k >= 0; k--) {
        var chk = items[k];
        var pos = chk.body.position;
        if (
          pos.y > pCfg.worldHeight + 135 ||
          pos.x < -140 ||
          pos.x > pCfg.worldWidth + 140
        ) {
          chk.fellOff = true;
          removeEntry(k);
          if (cb.onItemLost) {
            cb.onItemLost(chk);
          }
        }
      }
    }

    function triggerBouncePulse(strength) {
      var pulse = strength || 3.4;
      var now = performance.now();
      for (var i = 0; i < items.length; i++) {
        var entry = items[i];
        if (!entry.hasLanded) continue;
        var b = entry.body;
        Body.setVelocity(b, {
          x: b.velocity.x * 1.04,
          y: Math.min(b.velocity.y, 0) - pulse
        });
        Body.setAngularVelocity(b, b.angularVelocity + (Math.random() - 0.5) * 0.06);
        entry.dizzyUntil = Math.max(entry.dizzyUntil || 0, now + 700);
      }
    }

    function removeEntry(index) {
      var entry = items[index];
      if (!entry) return;
      World.remove(engine.world, entry.body);
      delete bodyMap[entry.body.id];
      if (entry.body.parts) {
        for (var p = 0; p < entry.body.parts.length; p++) {
          delete bodyMap[entry.body.parts[p].id];
        }
      }
      items.splice(index, 1);
    }

    function reset(keepPhase) {
      for (var i = items.length - 1; i >= 0; i--) {
        removeEntry(i);
      }
      currentWeightTilt = 0;
      if (!keepPhase) {
        swayPhase = 0;
      }
      Body.setVelocity(platform, { x: 0, y: 0 });
      Body.setAngularVelocity(platform, 0);
      Body.setPosition(platform, { x: pCfg.platformPivotX, y: pCfg.platformPivotY });
      Body.setAngle(platform, 0);
    }

    function getTowerStats(targetLineY) {
      var highestY = pCfg.platformPivotY;
      var reachingTarget = false;
      var stableCount = 0;

      for (var i = 0; i < items.length; i++) {
        var entry = items[i];
        var b = entry.body;
        if (!entry.hasLanded) continue;

        var topY = b.bounds.min.y;
        if (topY < highestY) {
          highestY = topY;
        }

        var speed = Math.hypot(b.velocity.x, b.velocity.y);
        var angSpeed = Math.abs(b.angularVelocity);
        if (speed < 2.2 && angSpeed < 0.14) {
          stableCount += 1;
          if (topY <= targetLineY + 6) {
            reachingTarget = true;
          }
        }
      }

      return {
        highestY: highestY,
        reachingTarget: reachingTarget,
        stableCount: stableCount,
        totalCount: items.length
      };
    }

    function drawPhysicsHitboxes(ctx) {
      ctx.save();
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 3]);

      // Platform vertices
      drawBodyVertices(ctx, platform, 'rgba(255, 210, 63, 0.25)', '#FFD23F');

      // Item part vertices
      for (var i = 0; i < items.length; i++) {
        var b = items[i].body;
        var parts = b.parts && b.parts.length > 1 ? b.parts.slice(1) : [b];
        for (var p = 0; p < parts.length; p++) {
          drawBodyVertices(ctx, parts[p], 'rgba(59, 206, 172, 0.26)', '#EE4266');
        }
        // Center of mass crosshair
        ctx.setLineDash([]);
        ctx.strokeStyle = '#1B1B2F';
        ctx.beginPath();
        ctx.moveTo(b.position.x - 5, b.position.y);
        ctx.lineTo(b.position.x + 5, b.position.y);
        ctx.moveTo(b.position.x, b.position.y - 5);
        ctx.lineTo(b.position.x, b.position.y + 5);
        ctx.stroke();
        ctx.setLineDash([5, 3]);
      }

      ctx.restore();
    }

    function drawBodyVertices(ctx, bodyPart, fillStyle, strokeStyle) {
      var verts = bodyPart.vertices;
      if (!verts || !verts.length) return;
      ctx.beginPath();
      ctx.moveTo(verts[0].x, verts[0].y);
      for (var i = 1; i < verts.length; i++) {
        ctx.lineTo(verts[i].x, verts[i].y);
      }
      ctx.closePath();
      ctx.fillStyle = fillStyle;
      ctx.fill();
      ctx.strokeStyle = strokeStyle;
      ctx.stroke();
    }

    function setGravity(g) {
      engine.gravity.y = typeof g === 'number' && g > 0 ? g : pCfg.gravity;
    }

    return {
      engine: engine,
      platform: platform,
      getItems: function () {
        return items;
      },
      spawnItem: spawnItem,
      step: step,
      reset: reset,
      setGravity: setGravity,
      triggerBouncePulse: triggerBouncePulse,
      getTowerStats: getTowerStats,
      drawPhysicsHitboxes: drawPhysicsHitboxes
    };
  }

  YigYik.Physics = {
    createEngineController: createEngineController
  };
})(window);
