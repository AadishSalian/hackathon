# Vice Hacks site (GTA 6-inspired, fan-made)

    npm install
    npm run dev        # http://localhost:3000

## Where things go
- Text, dates, tracks, schedule, prizes, sponsors, FAQ -> src/config/hackathonData.js
- Images -> public/img/  (already filled; keep the same filenames)
- Colors -> top of src/index.css (:root variables)
- Sections -> src/App.jsx (Hero, About, Tracks, Timeline, Prizes, Crew, Feed, Faq, Register)

## Images used
hero.webp, char_a/char_b.webp, palm_left/right.webp, sticker_24hrs.webp -> Hero
feed_1..4.webp -> About polaroids, feed_1..8.webp -> Trending feed
track_1..5.webp -> Tracks (add  img: "track_3.webp"  to a track in the data file to pick a poster)
vault.webp -> Prizes, paper_texture.webp -> page background, grain.png -> film grain
