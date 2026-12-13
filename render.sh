set -eo pipefail
g++ -O3 -ffast-math -march=native work/film.cpp -o work/film
A=public/assets
film(){
 echo "$@"
 work/film "$1" "$2" "$3" | ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgb24 -s $3x$(($3*9/16)) -r 24 -i - -pix_fmt yuv420p -c:v libx264 -threads 2 -preset veryfast -crf 16 -movflags +faststart "$A/$4.mp4"
 ffmpeg -loglevel error -y -i "$A/$4.mp4" -vf scale=640:360 -preset veryfast -crf 19 "$A/mobile/${4#*/}.mp4"
 ffmpeg -loglevel error -y -i "$A/$4.mp4" -frames:v 1 -quality 93 "$A/${4#*/}.webp"
}
film 0 192 1536 videos/01-origin-loop
film 1 240 1152 videos/02-chaos-loop
film 2 192 1152 videos/03-pattern-loop
film 6 240 1152 videos/05-perspective-loop
film 3 240 1024 awakening
film 7 36 1024 transitions/01-to-02
film 8 36 1024 transitions/02-to-03
film 9 36 1024 transitions/03-to-04
for n in awakening transitions/{01-to-02,02-to-03,03-to-04}; do
 mkdir -p "$A/frames/${n#*/}" "$A/mobile/${n#*/}"
 ffmpeg -loglevel error -y -i "$A/$n.mp4" -quality 83 -compression_level 1 -c:v libwebp -f image2 "$A/frames/${n#*/}/frame_%04d.webp" -vf scale=512:288 -quality 76 -compression_level 1 -c:v libwebp -f image2 "$A/mobile/${n#*/}/frame_%04d.webp"
done
