# Appendix A — competition thresholds (provisional-v1)

## APPENDIX A — EXACT PROVISIONAL COMPETITION REFERENCE DATA

The following compact groups are generated from the actual workbook's strength and cardio data tabs. Each row represents five threshold records in tier order Bronze, Silver, Gold, Diamond, Titan. All thresholds and bodyweight classes are provisional. kg thresholds are minimums; cardio seconds are maximums. Initiate is below Bronze for an otherwise eligible mark, Unranked is no eligible mark. Open upper bound `open` represents the workbook's sentinel 999 (not an actual maximum). `refKg` is the workbook's reference weight, retained for traceability, not used as a substitute for the athlete's measured/declared weight. Category lower bounds are exclusive and upper bounds inclusive. Do not modify values, interpolate or invent thresholds. Use these tables as demo data, version `provisional-v1`. Event keys are stable identifiers proposed for implementation; English labels translate the supplied source event names.

### A.1 Event ID dictionary

| Sport | Event ID | Display name |
|---|---|---|
| Streetlifting | weighted-pull-up | Weighted Pull-up — 1RM |
| Streetlifting | weighted-dip | Weighted Dip — 1RM |
| Streetlifting | weighted-muscle-up | Weighted Muscle-up — 1RM |
| Powerlifting | bench-press | Bench Press — 1RM |
| Powerlifting | squat | Squat — 1RM |
| Powerlifting | deadlift | Deadlift — 1RM |
| Strongman | log-lift | Log Lift — 1RM |
| Strongman | axle-press | Axle Press — 1RM |
| Strongman | farmer-carry-20m | Farmer Carry — 20 m, total kg |
| Strongman | atlas-stones | Atlas Stones — 1RM |
| Strongman | super-yoke-20m | Super Yoke — 20 m, total kg |
| Running | run-5k | 5 km |
| Running | run-10k | 10 km |
| Running | run-half-marathon | Half Marathon |
| Running | run-marathon | Marathon |
| Cycling | cycle-10k | 10 km time trial |
| Cycling | cycle-20k | 20 km time trial |
| Cycling | cycle-40k | 40 km time trial |
| Cycling | cycle-100k | 100 km time trial |
| Cycling | cycle-60k | 60 km time trial |
| Cycling | cycle-80k | 80 km time trial |

### A.2 Strength thresholds (133 groups; 665 records)

CSV columns: sport,eventId,division,lowerKgExclusive,upperKgInclusive,refKg,BronzeKg,SilverKg,GoldKg,DiamondKg,TitanKg. The first lower bound is 0, and valid bodyweight must be positive. `open` is the unrestricted upper class.

```csv
sport,eventId,division,lowerKgExclusive,upperKgInclusive,refKg,BronzeKg,SilverKg,GoldKg,DiamondKg,TitanKg
Streetlifting,weighted-pull-up,Male,0,56,54,7.5,17.5,30,42.5,62.5
Streetlifting,weighted-pull-up,Male,56,60,58,10,17.5,30,45,65
Streetlifting,weighted-pull-up,Male,60,67.5,64,10,17.5,32.5,47.5,70
Streetlifting,weighted-pull-up,Male,67.5,75,71,10,20,35,50,75
Streetlifting,weighted-pull-up,Male,75,82.5,79,10,22.5,37.5,52.5,80
Streetlifting,weighted-pull-up,Male,82.5,90,86,12.5,22.5,40,57.5,85
Streetlifting,weighted-pull-up,Male,90,100,95,12.5,25,42.5,60,90
Streetlifting,weighted-pull-up,Male,100,110,105,12.5,25,45,65,97.5
Streetlifting,weighted-pull-up,Male,110,open,118,15,27.5,47.5,70,105
Streetlifting,weighted-pull-up,Female,0,48,46,0,5,10,22.5,37.5
Streetlifting,weighted-pull-up,Female,48,52,50,0,5,12.5,22.5,37.5
Streetlifting,weighted-pull-up,Female,52,56,54,0,5,12.5,25,40
Streetlifting,weighted-pull-up,Female,56,60,58,0,5,12.5,25,42.5
Streetlifting,weighted-pull-up,Female,60,67.5,64,0,5,12.5,27.5,45
Streetlifting,weighted-pull-up,Female,67.5,open,74,0,5,15,30,50
Streetlifting,weighted-dip,Male,0,56,54,12.5,25,42.5,62.5,92.5
Streetlifting,weighted-dip,Male,56,60,58,12.5,27.5,45,65,97.5
Streetlifting,weighted-dip,Male,60,67.5,64,15,27.5,47.5,70,102.5
Streetlifting,weighted-dip,Male,67.5,75,71,15,30,50,75,110
Streetlifting,weighted-dip,Male,75,82.5,79,15,32.5,52.5,80,117.5
Streetlifting,weighted-dip,Male,82.5,90,86,17.5,35,57.5,85,125
Streetlifting,weighted-dip,Male,90,100,95,17.5,37.5,60,90,132.5
Streetlifting,weighted-dip,Male,100,110,105,20,37.5,65,97.5,142.5
Streetlifting,weighted-dip,Male,110,open,118,20,42.5,70,105,152.5
Streetlifting,weighted-dip,Female,0,48,46,0,7.5,20,35,55
Streetlifting,weighted-dip,Female,48,52,50,0,10,20,37.5,60
Streetlifting,weighted-dip,Female,52,56,54,0,10,22.5,37.5,62.5
Streetlifting,weighted-dip,Female,56,60,58,0,10,22.5,40,65
Streetlifting,weighted-dip,Female,60,67.5,64,0,10,25,42.5,70
Streetlifting,weighted-dip,Female,67.5,open,74,0,12.5,27.5,47.5,75
Streetlifting,weighted-muscle-up,Male,0,56,54,0,5,12.5,25,42.5
Streetlifting,weighted-muscle-up,Male,56,60,58,0,5,12.5,25,42.5
Streetlifting,weighted-muscle-up,Male,60,67.5,64,0,5,12.5,25,42.5
Streetlifting,weighted-muscle-up,Male,67.5,75,71,0,5,15,27.5,45
Streetlifting,weighted-muscle-up,Male,75,82.5,79,0,7.5,17.5,27.5,50
Streetlifting,weighted-muscle-up,Male,82.5,90,86,0,7.5,17.5,32.5,52.5
Streetlifting,weighted-muscle-up,Male,90,100,95,0,7.5,20,35,55
Streetlifting,weighted-muscle-up,Male,100,110,105,0,7.5,20,37.5,60
Streetlifting,weighted-muscle-up,Male,110,open,118,0,10,22.5,40,67.5
Streetlifting,weighted-muscle-up,Female,0,48,46,0,2.5,5,12.5,22.5
Streetlifting,weighted-muscle-up,Female,48,52,50,0,2.5,5,12.5,22.5
Streetlifting,weighted-muscle-up,Female,52,56,54,0,2.5,5,12.5,22.5
Streetlifting,weighted-muscle-up,Female,56,60,58,0,2.5,5,12.5,25
Streetlifting,weighted-muscle-up,Female,60,67.5,64,0,2.5,5,12.5,25
Streetlifting,weighted-muscle-up,Female,67.5,open,74,0,2.5,5,15,30
Powerlifting,bench-press,Male,0,59,56,32.5,52.5,75,105,135
Powerlifting,bench-press,Male,59,66,63,35,55,82.5,112.5,147.5
Powerlifting,bench-press,Male,66,74,70,37.5,60,87.5,120,157.5
Powerlifting,bench-press,Male,74,83,79,40,65,95,130,170
Powerlifting,bench-press,Male,83,93,88,42.5,70,102.5,140,182.5
Powerlifting,bench-press,Male,93,105,99,47.5,75,110,150,197.5
Powerlifting,bench-press,Male,105,120,113,50,82.5,120,165,215
Powerlifting,bench-press,Male,120,open,132,55,90,132.5,182.5,237.5
Powerlifting,bench-press,Female,0,47,45,17.5,30,45,62.5,82.5
Powerlifting,bench-press,Female,47,52,50,17.5,30,50,67.5,90
Powerlifting,bench-press,Female,52,57,55,20,32.5,52.5,70,95
Powerlifting,bench-press,Female,57,63,60,20,35,55,75,100
Powerlifting,bench-press,Female,63,69,66,22.5,37.5,57.5,80,107.5
Powerlifting,bench-press,Female,69,76,73,22.5,40,62.5,85,112.5
Powerlifting,bench-press,Female,76,84,80,25,42.5,67.5,90,120
Powerlifting,bench-press,Female,84,open,92,27.5,45,72.5,100,132.5
Powerlifting,squat,Male,0,59,56,47.5,80,120,160,207.5
Powerlifting,squat,Male,59,66,63,52.5,87.5,130,172.5,225
Powerlifting,squat,Male,66,74,70,55,92.5,137.5,185,240
Powerlifting,squat,Male,74,83,79,60,100,150,200,260
Powerlifting,squat,Male,83,93,88,65,107.5,160,215,280
Powerlifting,squat,Male,93,105,99,70,115,172.5,232.5,300
Powerlifting,squat,Male,105,120,113,75,125,190,252.5,327.5
Powerlifting,squat,Male,120,open,132,85,140,210,280,362.5
Powerlifting,squat,Female,0,47,45,25,45,70,100,132.5
Powerlifting,squat,Female,47,52,50,27.5,50,75,107.5,142.5
Powerlifting,squat,Female,52,57,55,27.5,52.5,80,112.5,150
Powerlifting,squat,Female,57,63,60,30,55,85,120,160
Powerlifting,squat,Female,63,69,66,32.5,57.5,90,127.5,170
Powerlifting,squat,Female,69,76,73,35,62.5,97.5,137.5,182.5
Powerlifting,squat,Female,76,84,80,35,67.5,102.5,145,192.5
Powerlifting,squat,Female,84,open,92,40,72.5,112.5,157.5,210
Powerlifting,deadlift,Male,0,59,56,65,95,145,192.5,247.5
Powerlifting,deadlift,Male,59,66,63,70,102.5,155,207.5,267.5
Powerlifting,deadlift,Male,66,74,70,75,110,167.5,222.5,287.5
Powerlifting,deadlift,Male,74,83,79,80,120,180,240,310
Powerlifting,deadlift,Male,83,93,88,85,127.5,192.5,257.5,332.5
Powerlifting,deadlift,Male,93,105,99,92.5,140,207.5,277.5,360
Powerlifting,deadlift,Male,105,120,113,100,152.5,227.5,302.5,390
Powerlifting,deadlift,Male,120,open,132,112.5,167.5,252.5,335,432.5
Powerlifting,deadlift,Female,0,47,45,37.5,62.5,90,127.5,162.5
Powerlifting,deadlift,Female,47,52,50,40,67.5,97.5,137.5,172.5
Powerlifting,deadlift,Female,52,57,55,42.5,70,105,147.5,185
Powerlifting,deadlift,Female,57,63,60,45,75,110,155,195
Powerlifting,deadlift,Female,63,69,66,47.5,80,117.5,165,207.5
Powerlifting,deadlift,Female,69,76,73,50,85,125,175,222.5
Powerlifting,deadlift,Female,76,84,80,55,90,132.5,187.5,235
Powerlifting,deadlift,Female,84,open,92,60,100,145,205,257.5
Strongman,log-lift,Male,0,80,76,37.5,55,80,107.5,145
Strongman,log-lift,Male,80,90,85,40,60,85,115,155
Strongman,log-lift,Male,90,105,98,45,65,92.5,125,170
Strongman,log-lift,Male,105,open,116,50,72.5,105,140,190
Strongman,log-lift,Female,0,64,60,17.5,27.5,40,60,87.5
Strongman,log-lift,Female,64,73,69,20,30,45,65,95
Strongman,log-lift,Female,73,82,78,22.5,32.5,47.5,70,102.5
Strongman,log-lift,Female,82,open,93,25,37.5,55,80,115
Strongman,axle-press,Male,0,80,76,37.5,60,82.5,112.5,150
Strongman,axle-press,Male,80,90,85,40,65,90,120,160
Strongman,axle-press,Male,90,105,98,45,72.5,97.5,132.5,175
Strongman,axle-press,Male,105,open,116,50,80,110,147.5,195
Strongman,axle-press,Female,0,64,60,17.5,30,45,65,92.5
Strongman,axle-press,Female,64,73,69,20,32.5,50,70,100
Strongman,axle-press,Female,73,82,78,22.5,35,55,75,107.5
Strongman,axle-press,Female,82,open,93,25,40,60,85,122.5
Strongman,farmer-carry-20m,Male,0,80,76,47.5,82.5,120,167.5,222.5
Strongman,farmer-carry-20m,Male,80,90,85,50,90,130,180,240
Strongman,farmer-carry-20m,Male,90,105,98,55,97.5,142.5,197.5,262.5
Strongman,farmer-carry-20m,Male,105,open,116,60,110,160,220,295
Strongman,farmer-carry-20m,Female,0,64,60,22.5,45,72.5,110,145
Strongman,farmer-carry-20m,Female,64,73,69,25,50,80,120,160
Strongman,farmer-carry-20m,Female,73,82,78,27.5,55,87.5,130,172.5
Strongman,farmer-carry-20m,Female,82,open,93,30,60,97.5,145,195
Strongman,atlas-stones,Male,0,80,76,47.5,77.5,120,160,225
Strongman,atlas-stones,Male,80,90,85,50,85,127.5,172.5,240
Strongman,atlas-stones,Male,90,105,98,55,90,140,187.5,262.5
Strongman,atlas-stones,Male,105,open,116,62.5,102.5,157.5,210,295
Strongman,atlas-stones,Female,0,64,60,22.5,37.5,60,90,135
Strongman,atlas-stones,Female,64,73,69,25,42.5,67.5,97.5,147.5
Strongman,atlas-stones,Female,73,82,78,27.5,45,70,105,160
Strongman,atlas-stones,Female,82,open,93,30,52.5,82.5,120,177.5
Strongman,super-yoke-20m,Male,0,80,76,85,147.5,227.5,335,455
Strongman,super-yoke-20m,Male,80,90,85,90,162.5,247.5,360,492.5
Strongman,super-yoke-20m,Male,90,105,98,100,175,270,395,537.5
Strongman,super-yoke-20m,Male,105,open,116,107.5,197.5,305,440,605
Strongman,super-yoke-20m,Female,0,64,60,40,80,137.5,220,297.5
Strongman,super-yoke-20m,Female,64,73,69,45,90,152.5,240,327.5
Strongman,super-yoke-20m,Female,73,82,78,50,100,165,260,352.5
Strongman,super-yoke-20m,Female,82,open,93,55,107.5,185,290,400
```

### A.3 Running and cycling thresholds (20 groups; 100 records)

Maximum allowed times in seconds. No bodyweight category. Display times as mm:ss or h:mm:ss as appropriate.

```csv
sport,eventId,division,BronzeMaxSec,SilverMaxSec,GoldMaxSec,DiamondMaxSec,TitanMaxSec
Running,run-5k,Male,2100,1800,1500,1200,960
Running,run-5k,Female,2280,1980,1680,1380,1140
Running,run-10k,Male,4500,3720,3060,2520,2040
Running,run-10k,Female,4800,4020,3360,2760,2280
Running,run-half-marathon,Male,10200,8700,7200,6000,4800
Running,run-half-marathon,Female,10800,9300,7800,6600,5400
Running,run-marathon,Male,21600,18600,15600,12900,10500
Running,run-marathon,Female,22800,19800,16800,14100,11400
Cycling,cycle-10k,Male,1920,1560,1320,1080,900
Cycling,cycle-10k,Female,2100,1740,1440,1200,1020
Cycling,cycle-20k,Male,3900,3300,2760,2280,1920
Cycling,cycle-20k,Female,4320,3600,3000,2520,2100
Cycling,cycle-40k,Male,7800,6600,5400,4500,3720
Cycling,cycle-40k,Female,8700,7320,6000,5100,4200
Cycling,cycle-100k,Male,21600,18000,15000,12600,10500
Cycling,cycle-100k,Female,23400,19800,16500,14100,11700
Cycling,cycle-60k,Male,12420,10380,8580,7200,6000
Cycling,cycle-60k,Female,13620,11460,9480,8100,6720
Cycling,cycle-80k,Male,16980,14220,11820,9900,8220
Cycling,cycle-80k,Female,18480,15660,13020,11100,9180
```

### A.4 Data verification

Expected totals: five sports, 11 strength events, 10 cardio events, 21 events total; 133 strength category groups, 20 cardio groups; 765 distinct tier threshold records. Each group contains all five thresholds, ordered monotonically in the correct direction. The bodyweight category data and all threshold values are provisional. A future sport-specific review must establish event protocols before a real competitive launch.

