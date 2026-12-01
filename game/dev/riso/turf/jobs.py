import json,sys
A=[{"id":"wheelie","heat":"#ffe800","heatW":5,"track":"#1d1a17","gap":1.1},{"id":"museum","heat":"#ffe800","heatW":4,"track":"#1d1a17","gap":0.9},{"id":"lanyard","heat":"#ff48b0","heatW":4,"track":"#1d1a17","gap":0.9}]
rail=[[0,121],[60,121],[120,120],[165,118]]
J={"city":{"name":"turf-city","crop":[0,40,660,330],"sc":3,"opt":{"seed":7,"dot":9,"rail":rail,"arteries":A}},
 "run":{"name":"turf-run","crop":[130,60,240,180],"sc":7,"opt":{"seed":7,"dot":12,"waterDot":8,"rail":rail,"arteries":A}},
 "biennale":{"name":"turf-biennale","crop":[400,120,190,200],"sc":6,"opt":{"seed":7,"dot":12,"waterDot":8,"arteries":A}},
 "city2x":{"name":"turf-city2x","crop":[0,40,660,330],"sc":6,"opt":{"seed":7,"dot":14,"rail":rail,"arteries":A}}}
print(json.dumps([J[k] for k in sys.argv[1:]]))
