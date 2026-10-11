# Chipseal page and Arizona homepage imagery — validation

## Final requested result

The new `/chipseal` route features the supplied 47-second chipseal explainer. Following the user’s refinement, the hero now has only a small centered **Chip seal, explained.** headline above the prominent centered portrait video. The former promotional text column, topic list, duration/sound labels, and hero quote button were removed. Introductory chipseal information and contact actions remain below the hero.

The video preserves the original 1080 × 1350 (4:5) picture, narration, embedded on-screen captions, and duration. It was remuxed with MP4 fast-start without re-encoding or changing content, uploaded to this project’s media storage, and embedded with native controls, inline playback, metadata-only preloading, and no autoplay. A frame from the supplied video is used as the poster. The yellow play control disappears once playback starts, and player/source errors expose direct-video and telephone fallback links.

A shared header/footer now provides the Chip Seal link on desktop and mobile while retaining the Arizona company identity and (928) 660-0330. Quote links from the new page lead back to the unchanged three-field homepage quote form. The homepage service introduction also links to the explainer.

All old homepage images were replaced with the user’s five supplied Arizona visuals: `a.png`, `b.png`, `c.png`, `vist.png`, and `heat.png`. Optimized full-resolution and small WebP versions are served with responsive `srcSet`/`sizes`. The three driveway visuals appear uncropped in the portrait gallery. The comparison graphic is displayed at its original aspect ratio with both panels visible. The site-visit image is used in the larger-project service card. Illustration labels remain; no supplied people were identified as actual staff or customers, and no completed-project claims were added.

## Verification

TypeScript checking, all **15 Vitest tests**, the production build, and `git diff --check` passed for the final implementation. Both `/` and `/chipseal` were tested at **320, 375, 768, 1024, and 1440 pixels** with no horizontal overflow, loaded images, correct phone links, and responsive navigation. Desktop and mobile screenshots were reviewed, including the video-first hero and homepage gallery/comparison.

Actual browser playback was verified: metadata loads, duration is approximately 47 seconds, the source reports 1080 × 1350 pixels, click-to-play advances playback, pause works, and seeking to 25 seconds loads successfully. The video is paused until the user initiates playback. The chipseal-page quote action navigates successfully to the visible homepage form, and the mobile homepage menu links successfully to `/chipseal`. Quote success and reset states were rechecked using a mocked API response; no test leads were inserted into the database.

The final changes are in the development preview and will be saved in a final checkpoint. No separate publish action was requested or performed as part of these edits.
