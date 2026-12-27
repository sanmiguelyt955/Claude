import sys,json,cv2,numpy as np,mediapipe as mp
from mediapipe.tasks import python as P
from mediapipe.tasks.python import vision as V
f,n=sys.argv[1],int(sys.argv[2]);B=lambda x:P.BaseOptions(model_asset_path='mod/'+x)
R=V.RunningMode.VIDEO
pl=V.PoseLandmarker.create_from_options(V.PoseLandmarkerOptions(base_options=B('pose_landmarker_heavy.task'),running_mode=R,num_poses=n,min_pose_detection_confidence=.4))
hl=V.HandLandmarker.create_from_options(V.HandLandmarkerOptions(base_options=B('hand_landmarker.task'),running_mode=R,num_hands=2*n,min_hand_detection_confidence=.3,min_tracking_confidence=.3))
c=cv2.VideoCapture(f);fps=c.get(5);i=0;out=[];w=None
E=[(11,12),(11,13),(13,15),(12,14),(14,16),(11,23),(12,24),(23,24),(23,25),(25,27),(24,26),(26,28),(27,31),(28,32)]
while True:
    ok,im=c.read()
    if not ok:break
    m=mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(im,cv2.COLOR_BGR2RGB));t=int(i*1000/fps);p=pl.detect_for_video(m,t);h=hl.detect_for_video(m,t);H,W=im.shape[:2]
    out.append(dict(t=i/fps,pose=[[[q.x*W,q.y*H,q.visibility] for q in k] for k in p.pose_landmarks],world=[[[q.x,q.y,q.z] for q in k] for k in p.pose_world_landmarks],hand=[[[q.x*W,q.y*H,q.z*W] for q in k] for k in h.hand_landmarks],hw=[[[q.x,q.y,q.z] for q in k] for k in h.hand_world_landmarks],lado=[k[0].category_name for k in h.handedness]))
    for k in out[-1]['pose']:
        for a,b in E:cv2.line(im,(int(k[a][0]),int(k[a][1])),(int(k[b][0]),int(k[b][1])),(0,255,255),4)
    for k in out[-1]['hand']:
        for q in k:cv2.circle(im,(int(q[0]),int(q[1])),4,(0,255,0),-1)
    if w is None:w=cv2.VideoWriter(f[:-4]+'_p.mp4',cv2.VideoWriter_fourcc(*'mp4v'),fps,(W,H))
    w.write(im);i+=1
w.release();json.dump(dict(fps=fps,f=out),open(f[:-4]+'.json','w'))
print(f,i,'cuadros',round(fps,2),'fps; con persona',sum(len(o['pose'])>=n for o in out),'; con todas las manos',sum(len(o['hand'])>=2*n for o in out),'; con alguna',sum(len(o['hand'])>0 for o in out))
