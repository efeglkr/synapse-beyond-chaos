set -e
convert generated_images/exec-1* -depth 8 rgb:work/0.raw
for i in {0..5}; do
 convert generated_images/exec-5* -crop 670x378+$((i%2*678+3))+$((i/2*387+3)) -depth 8 rgb:work/$((i+1)).raw
done
