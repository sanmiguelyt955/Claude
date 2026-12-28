B='/home/user/Claude/entregas/baston-taburete/';R=B+'referencias/';CAJA=B+'caja/caja-nitorelo.png'
# quien, acompanante, lugar
V={
'v3':dict(Q="a 68-year-old Latin American mother, medium brown skin, short salt-and-pepper curly hair, round face, average build, 1.58 m, coral blouse, grey knit vest, beige trousers, black flat shoes",
 C="her 41-year-old daughter, light brown skin, black straight hair to the shoulders, white t-shirt, blue jeans, tan sandals",
 L="an ordinary Mexican street in late afternoon, a queue of six adults waiting at a street corn cart (elote cart) with a steaming pot, pavement, painted house walls; no chairs or benches anywhere"),
'v4':dict(Q="a 70-year-old Latina mother living in the United States, warm tan skin, silver bob hair, glasses with thin frames, slim, 1.60 m, lavender sweater, dark jeans, white walking sneakers",
 C="her 39-year-old son, tan skin, short black hair, trimmed beard, forest green hoodie, khaki pants",
 L="a bright suburban kitchen and dining area in the United States with a wooden dining table; one small US flag in a jar on the counter"),
'v5':dict(Q="a 72-year-old Spanish-speaking mother, fair olive skin, white short layered hair, soft wrinkles, plump, 1.55 m, burgundy cardigan over a cream blouse, black trousers, brown loafers",
 C="her 44-year-old daughter, fair skin, chestnut wavy hair, mustard sweater, dark jeans, ankle boots",
 L="a pedestrian street of an old Spanish town in the morning, a queue of adults at a small churros stall with a fryer, stone pavement, iron balconies; no chairs or terraces"),
'v6':dict(Q="a 74-year-old Latino father living in the United States, deep brown skin, short grey hair, grey moustache, sturdy build, 1.70 m, navy short-sleeve shirt, khaki trousers, brown shoes, a plain beige cap",
 C="his 45-year-old daughter, brown skin, dark curly hair, red t-shirt, denim shorts to the knee, white sneakers",
 L="a sunny sidewalk in a US small town during a street parade, a row of standing spectators seen from behind, a marching band with drums passing in the street; no chairs or curbs to sit on"),
'v7':dict(Q="a 71-year-old Latin American father on holiday, light skin with sun spots, balding with white side hair, lean, 1.72 m, light blue linen shirt, grey trousers, comfortable grey sneakers, a small crossbody bag",
 C="his 38-year-old daughter, light skin, blonde-brown hair in a bun, striped top, white trousers, sandals",
 L="a wide old stone plaza in Spain facing a large cathedral facade, bright day, tourists standing and taking photos; no benches anywhere"),
'v8':dict(Q="a 69-year-old Mexican father, medium brown skin, thick salt-and-pepper hair, stubble, average build, 1.66 m, checked flannel shirt, dark jeans, brown boots",
 C="a friendly medium-size tan mixed-breed dog on a red leash held in his hand, and his 36-year-old daughter, medium brown skin, long black braid, grey sweatshirt, black leggings, sneakers",
 L="a tree-lined park path in a Mexican neighborhood in the early evening, a popsicle cart far away; grass and path, no benches"),
'v9':dict(Q="a 73-year-old Latina mother, dark brown skin, short grey afro-textured hair, hoop earrings, average build, 1.59 m, teal blouse, long black skirt to mid calf, black sneakers",
 C="a queue of four strangers waiting at a bus stop, among them a woman about 60 with a shopping bag and a young man with a backpack",
 L="a city bus stop without any bench in a US Latino neighborhood, a red fire hydrant at the curb, murals on the wall, late morning"),
}
STYLE=" A realistic candid phone snapshot, vertical, one frame of a home video. The phone is propped about two and a half meters away. Nobody is posing. Everyday smartphone look, natural colors, neutral white balance, skin with visible pores and uneven texture, clothes with natural wrinkles, slight noise, mild compression, unedited, not retouched. Natural hands with five fingers. Every head fully inside the frame with plain empty space above the heads. Nobody looks at the camera. No text, no readable signs, no logos."
CANE=" PRODUCT: the folding cane of the reference images, exactly one in the whole picture: three straight silver steel tubes crossing at one round black joint, only the longest tube with one black T handle, black triangular fabric seat, grey rubber tips."
CL=" It is closed, the same as the closed reference: a slim bundle of silver tubes with folded black fabric and strap, 86 cm tall, reaching the hip."
OP=" It is open as a three-legged stool exactly like the open reference, seat 50 cm high at knee height, the three rubber tips flat on the ground."
def foto_b(v): d=V[v];return f"STORY: {d['L']}. {d['Q']} stands, full body, three-quarter view, holding the closed cane with both hands in front of the body, about to open it. Beside: {d['C']}, watching the hands, full body.{CL}{CANE}{STYLE}"
def foto_c(v,extra): d=V[v];return f"@Image1 shows the person, the companion, the clothes and the place: keep exactly the same people, faces, clothes, place and light. NEW MOMENT: {d['Q']} is now sitting comfortably and upright on the open cane seat, feet flat on the ground; the tube with the T handle rises in front, between the knees, and both hands rest on the handle. {extra}{OP}{CANE}{STYLE}"
VID="Vertical 9:16 home video, 4 seconds, one continuous shot, no cuts. It starts exactly on @Image1 and continues it: the same people, clothes, place, light and framing. The phone stays completely still. Real people, everyday phone look: natural colors, faint noise, light compression. @Image2 and @Image3 show the only product, only to learn its parts: three silver tubes, one round black joint, one black T handle, black triangular seat. "
END=" Nobody looks at the camera. Natural hands with five fingers. No speech, no captions, no music."
OPEN="ACTION, one calm continuous gesture by the older person standing upright: 0-0.6s slips the small strap off the folded fabric. 0.6-2.0s pulls the corner of the black fabric away; the three legs spread around the joint and the fabric stretches flat into a triangular seat with a soft click. 2.0-3.4s lowers it in front, bending only a little, and the three rubber tips rest on the ground. 3.4-4s one hand stays on the handle and the stool stands still. "
