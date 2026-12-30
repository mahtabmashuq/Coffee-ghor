"""Rebuild 2:49 from two room plates plus one chamber crop, as the app would, and compare with the true render."""
from PIL import Image; import numpy as np
from scipy.ndimage import gaussian_filter as gf
R=lambda n:np.asarray(Image.open('../art/%s.webp'%n).convert('RGB')).astype(float)
a,b,c=R('brew-a'),R('brew'),R('brew-c'); p=.455
room=a*(1-p)+c*p
m=np.zeros(a.shape[:2]); s=3; yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]; y=yy/s; x=xx/s
t=(y-158)/(240-158); hw=54*(1-t)+36*t; m=((y>158)&(y<243)&(np.abs(x-195)<hw)).astype(float); m=gf(m,3)[...,None]
o=room*(1-m)+b*m
Image.fromarray(np.hstack([o,b])[150:1350].astype(np.uint8)).resize((1170,600)).save('../shots/layers.png'); print('mean abs diff',np.abs(o-b)[:1200].mean())
