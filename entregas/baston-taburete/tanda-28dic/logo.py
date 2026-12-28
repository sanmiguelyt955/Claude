import cv2,numpy as np
def P(reg,sx,sy,pts): return np.array([[reg[0]+x/sx,reg[1]+y/sy] for x,y in pts],np.int32)
J={'v8b':[((679,1289),3.91,4.86,[(90,238),(102,158),(132,192),(190,162),(250,105),(278,62),(274,112),(218,184),(152,238),(115,252)]),
          ((765,1363),3.91,3.64,[(244,78),(264,72),(286,135),(322,40),(348,32),(304,158),(280,205),(262,135)])],
   'v8c':[((805,1330),5.14,5.07,[(136,122),(156,118),(188,190),(232,78),(250,90),(208,208),(184,252),(164,188)]),
          ((707,1245),5.29,5.14,[(72,258),(108,222),(168,188),(226,102),(244,108),(208,200),(152,248),(84,288)])]}
filas=[]
for k,cs in J.items():
    a=cv2.imread('orig/'+k+'.png');m=np.zeros(a.shape[:2],np.uint8)
    for r,sx,sy,p in cs: cv2.fillPoly(m,[P(r,sx,sy,p)],255)
    m=cv2.dilate(m,np.ones((3,3),np.uint8))
    b=cv2.inpaint(a,m,3,cv2.INPAINT_NS);cv2.imwrite(k+'.png',b)
    for r,sx,sy,p in cs:
        w,h=int(360/sx),int(360/sy);v=lambda i:cv2.resize(i[r[1]:r[1]+h,r[0]:r[0]+w],(360,360),interpolation=cv2.INTER_CUBIC)
        filas.append(np.hstack([v(a),v(b)]))
cv2.imwrite('logo.jpg',np.vstack(filas))
