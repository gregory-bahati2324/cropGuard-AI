# Sample images needed here

The landing page shows a small "what to look for" gallery — one healthy
and one diseased example photo per crop. Add these 4 files here, using
these EXACT filenames (LandingPage.tsx references them by these exact
paths):

    maize_healthy.jpg
    maize_disease.jpg
    bean_healthy.jpg
    bean_disease.jpg

## Where to get these images

Pick ONE clear, representative image per file from your own training
dataset — not a random photo from the internet. It should visually match
what your model was actually trained on (same general photo
style/lighting/framing your dataset uses), so the "what to look for"
examples set an accurate expectation for the kind of photo a farmer
should take.

## Before adding them

Compress/resize each image to a few hundred KB (they're shown as small
64x64 thumbnails — there's no need for full resolution).

Until these files are added, the app shows a small leaf icon placeholder
instead of a broken image (see components/SampleThumb.tsx's onError
handler).

When banana support is ready, add banana_healthy.jpg / banana_disease.jpg
here too and add "banana" back to the CROPS list in LandingPage.tsx.
