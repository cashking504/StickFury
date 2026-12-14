extends Node2D

const FLOOR := 392.0
const INK := Color("e8f8ff")
const RED := Color("ff344f")
const CYAN := Color("52f4df")
const WEAPONS := ["FISTS", "KNIFE", "BLASTER", "ROCKET"]
var p := Vector2(480, FLOOR)
var vy := 0.0
var facing := 1.0
var hp := 100.0
var wave := 0
var score := 0
var combo := 0
var combo_timer := 0.0
var clock := 0.0
var cooldown := 0.0
var hit_flash := 0.0
var attack := ""
var weapon := 0
var ammo := [0, 0, 24, 5]
var enemies: Array[Dictionary] = []
var particles: Array[Dictionary] = []
var shots: Array[Dictionary] = []
var touches: Dictionary = {}
var controls := {"L":Vector2(70,480),"R":Vector2(153,480),"JUMP":Vector2(236,480),"BLOCK":Vector2(625,480),"PUNCH":Vector2(716,480),"KICK":Vector2(807,480),"FIRE":Vector2(898,480)}
var state := "title"
var blood := true
var wave_delay := 0.0
var swap_prev := false

func reset() -> void:
	p = Vector2(480,FLOOR)
	vy = 0.0
	facing = 1.0
	hp = 100.0
	wave = 0
	score = 0
	combo = 0
	combo_timer = 0.0
	cooldown = 0.0
	hit_flash = 0.0
	attack = ""
	weapon = 0
	ammo = [0,0,24,5]
	enemies.clear()
	particles.clear()
	shots.clear()
	touches.clear()
	state = "play"
	next_wave()

func next_wave() -> void:
	wave += 1
	wave_delay = 1.4
	ammo[2] += 8
	ammo[3] += 2
	hp = minf(100.0,hp+10.0)
	for i in range(mini(2+wave, 10)):
		var boss := wave % 5 == 0 and i == 0
		var health := 150.0 + wave*10 if boss else 38.0 + wave*8
		var x := 35.0 + i*28 if i % 2 == 0 else 925.0-i*28
		enemies.append({"x":x,"hp":health,"max":health,"cd":1.0+randf(),"flash":0.0,"boss":boss,"face":1.0})

func _input(event: InputEvent) -> void:
	if event is InputEventScreenTouch:
		if event.pressed:
			var q: Vector2 = event.position
			if state != "play":
				if state == "pause":
					if q.y > 345 and q.y < 450: reset()
					else: state = "play"
				elif q.y > 390 and q.y < 450:
					blood = not blood
				else:
					reset()
				return
			if Rect2(760,12,188,50).has_point(q):
				weapon = (weapon+1)%WEAPONS.size()
				return
			if Rect2(450,12,60,50).has_point(q):
				state = "pause"
				touches.clear()
				return
			touches[event.index] = control_at(q)
		else:
			touches.erase(event.index)
	elif event is InputEventScreenDrag and touches.has(event.index):
		touches[event.index] = control_at(event.position)

func control_at(q: Vector2) -> String:
	for k in controls:
		if q.distance_to(controls[k]) < 43:
			return k
	return ""

func held(k: String, key: Key) -> bool:
	return touches.values().has(k) or Input.is_physical_key_pressed(key)

func _process(dt: float) -> void:
	dt = minf(dt,0.04)
	clock += dt
	if state != "play":
		if Input.is_action_just_pressed("ui_accept"):
			if state == "pause": state = "play"
			else: reset()
		queue_redraw()
		return
	if Input.is_action_just_pressed("ui_cancel"):
		state = "pause"
		touches.clear()
		return
	var swap := Input.is_physical_key_pressed(KEY_Q)
	if swap and not swap_prev: weapon = (weapon+1)%WEAPONS.size()
	swap_prev = swap
	var move := float(held("R",KEY_D))-float(held("L",KEY_A))
	var guard := held("BLOCK",KEY_SHIFT)
	if move != 0.0: facing = move
	p.x = clampf(p.x+move*dt*(105.0 if guard else 245.0),24,936)
	if held("JUMP",KEY_SPACE) and p.y >= FLOOR: vy = -480
	vy += 1120*dt
	p.y = minf(FLOOR,p.y+vy*dt)
	if p.y >= FLOOR: vy = 0
	cooldown = maxf(0,cooldown-dt)
	hit_flash = maxf(0,hit_flash-dt)
	combo_timer -= dt
	if combo_timer <= 0: combo = 0
	if cooldown <= 0 and not guard:
		if held("PUNCH",KEY_J): melee("punch",20,65,0.23)
		elif held("KICK",KEY_K): melee("kick",31,95,0.4)
		elif held("FIRE",KEY_L): fire_weapon()
	for e in enemies:
		e["flash"] = maxf(0,float(e["flash"])-dt)
		e["cd"] = maxf(0,float(e["cd"])-dt)
		if e["hp"] <= 0: continue
		var delta: float = p.x-e["x"]
		e["face"] = signf(delta)
		var reach := 55.0 if e["boss"] else 39.0
		if absf(delta)>reach:
			e["x"] += signf(delta)*dt*(67.0+wave*5)
		elif e["cd"] <= 0 and absf(p.y-FLOOR)<72:
			e["cd"] = 1.05
			hp -= (3.0 if guard else 10.0)*(1.7 if e["boss"] else 1.0)
			hit_flash = 0.14
			burst(p-Vector2(0,45),8,RED if blood else CYAN)
	for s in shots:
		s["x"] += s["vx"]*dt
		s["life"] -= dt
		for e in enemies:
			if e["hp"]>0 and absf(e["x"]-s["x"])<32 and absf(s["y"]-(FLOOR-40))<65:
				if s["rocket"]:
					burst(Vector2(s["x"],s["y"]),36,Color("ffa64f"))
					for target in enemies:
						if absf(target["x"]-s["x"])<140: damage(target,75)
				else: damage(e,38)
				s["life"] = 0.0
				break
	shots = shots.filter(func(s): return s["life"]>0 and s["x"]>0 and s["x"]<960)
	enemies = enemies.filter(func(e): return e["hp"]>0)
	for b in particles:
		b["pos"] += b["vel"]*dt
		b["vel"] += Vector2(0,520)*dt
		b["life"] -= dt
	particles = particles.filter(func(b): return b["life"]>0)
	if hp <= 0: state = "over"
	if enemies.is_empty() and state == "play":
		wave_delay -= dt
		if wave_delay<=0: next_wave()
	queue_redraw()

func melee(kind: String, amount: float, reach: float, wait: float) -> void:
	attack = kind
	cooldown = wait
	for e in enemies:
		var dx: float = e["x"]-p.x
		if dx*facing >= -12 and absf(dx)<reach and absf(p.y-FLOOR)<90:
			damage(e,amount)
			e["x"] = clampf(e["x"]+facing*18,20,940)

func fire_weapon() -> void:
	if weapon == 0: melee("punch",20,65,0.25)
	elif weapon == 1: melee("knife",43,80,0.3)
	elif ammo[weapon]>0:
		ammo[weapon]-=1
		attack="fire"
		cooldown=0.85 if weapon==3 else 0.3
		shots.append({"x":p.x+facing*34,"y":p.y-45,"vx":facing*(510 if weapon==3 else 950),"life":2.0,"rocket":weapon==3})

func damage(e: Dictionary, amount: float) -> void:
	if e["hp"]<=0: return
	e["hp"]-=amount
	e["flash"]=0.13
	combo+=1
	combo_timer=1.8
	score+=10*combo
	burst(Vector2(e["x"],FLOOR-45),24,RED if blood else CYAN)
	if e["hp"]<=0: score+=100

func burst(origin: Vector2, n: int, color: Color) -> void:
	for i in range(n):
		particles.append({"pos":origin,"vel":Vector2(randf_range(-200,200),randf_range(-240,-35)),"life":randf_range(0.25,0.65),"c":color})

func label_at(s: String, x: float, y: float, size: int=20, c: Color=INK) -> void:
	draw_string(ThemeDB.fallback_font,Vector2(x,y),s,HORIZONTAL_ALIGNMENT_LEFT,-1,size,c)

func fighter(origin: Vector2, face: float, color: Color, phase: float, action: String="", scale_factor: float=1.0) -> void:
	var h := origin+Vector2(0,-64)*scale_factor
	var chest := origin+Vector2(0,-44)*scale_factor
	var hip := origin+Vector2(0,-26)*scale_factor
	var arm := chest+Vector2(18*face,14)*scale_factor
	var leg := origin+Vector2(12*face+phase,0)*scale_factor
	var other := origin+Vector2(-12*face-phase,0)*scale_factor
	if action in ["punch","knife","fire"]: arm=chest+Vector2(34*face,-2)*scale_factor
	if action=="kick": leg=hip+Vector2(43*face,-9)*scale_factor
	if action=="block": arm=chest+Vector2(12*face,-19)*scale_factor
	draw_circle(h,10*scale_factor,color)
	draw_line(chest,hip,color,6*scale_factor,true)
	draw_line(chest,arm,color,5*scale_factor,true)
	draw_line(chest,chest+Vector2(-15*face,16)*scale_factor,color,5*scale_factor,true)
	draw_line(hip,leg,color,5*scale_factor,true)
	draw_line(hip,other,color,5*scale_factor,true)
	if action=="knife": draw_line(arm,arm+Vector2(18*face,-3),Color("c8d0dc"),4,true)
	if action=="fire": draw_line(arm,arm+Vector2(19*face,0),Color("ffb55b"),7,true)

func _draw() -> void:
	draw_rect(Rect2(0,0,960,540),Color("101425"))
	for i in range(12):
		var height := 105+((i*73)%155)
		draw_rect(Rect2(i*82,392-height,70,height),Color("192238"))
		for j in range(3):
			draw_rect(Rect2(i*82+11+j*18,408-height,8,13),Color("30445c"))
	draw_rect(Rect2(0,FLOOR,960,148),Color("171c2b"))
	draw_line(Vector2(0,FLOOR),Vector2(960,FLOOR),CYAN,2)
	if state=="title" or state=="over" or state=="pause":
		draw_rect(Rect2(130,95,700,350),Color("0b1020"))
		label_at("STICK FURY" if state=="title" else ("GAME OVER" if state=="over" else "PAUSED"),318,195,52,CYAN)
		label_at("KARATE  /  WEAPONS  /  SURVIVAL",278,240,20)
		label_at("TAP TO START" if state=="title" else ("TAP TO RESTART" if state=="over" else "TAP TO RESUME"),350,305,25)
		label_at("SCORE  %d"%score,414,353,20)
		label_at("TAP HERE TO RESTART" if state=="pause" else "BLOOD: "+("ON" if blood else "OFF")+"  (TAP TO TOGGLE)",330,420,18,RED)
		return
	for e in enemies:
		var scale_factor := 1.4 if e["boss"] else 1.0
		var enemy_action := "punch" if e["cd"] > 0.88 and absf(e["x"]-p.x)<60 else ""
		fighter(Vector2(e["x"],FLOOR),e["face"],INK if e["flash"]>0 else RED,sin(clock*12+e["x"])*7,enemy_action,scale_factor)
		draw_rect(Rect2(e["x"]-22,FLOOR-88*scale_factor,44,4),Color("392335"))
		draw_rect(Rect2(e["x"]-22,FLOOR-88*scale_factor,44*maxf(0,e["hp"]/e["max"]),4),RED)
	var act := attack if cooldown>0.06 else ""
	if held("BLOCK",KEY_SHIFT): act="block"
	fighter(p,facing,RED if hit_flash>0 else CYAN,sin(clock*14)*5,act)
	for s in shots: draw_circle(Vector2(s["x"],s["y"]),7 if s["rocket"] else 3,Color("ffb55b"))
	for b in particles: draw_circle(b["pos"],3.2,b["c"])
	label_at("HP",20,30,16)
	draw_rect(Rect2(20,40,210,12),Color("32394c"))
	draw_rect(Rect2(20,40,210*clampf(hp/100,0,1),12),CYAN)
	label_at("WAVE %02d"%wave,265,32,22)
	label_at("II",470,34,25)
	label_at("SCORE %d"%score,535,32,18)
	label_at(WEAPONS[weapon]+("  %d"%ammo[weapon] if weapon>=2 else ""),770,32,20,CYAN)
	label_at("TAP TO SWITCH",770,51,12)
	if combo>1: label_at("%d HIT COMBO"%combo,400,86,25,Color("ffb55b"))
	for k in controls:
		var q: Vector2 = controls[k]
		draw_circle(q,37,Color("304052") if not touches.values().has(k) else Color("486879"))
		draw_arc(q,37,0,TAU,32,CYAN if k in ["PUNCH","KICK","FIRE"] else Color("708199"),2,true)
		label_at(k,q.x-k.length()*4.2,q.y+5,15)
