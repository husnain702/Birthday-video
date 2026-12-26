# Celestial Birthday Website

A standalone, interactive **Midnight Starlight & Golden Lanterns** birthday website project.

## Folder Structure

```text
celestial-birthday-website/
├── index.html          # Main website page
├── css/
│   └── styles.css      # Theme, layout, responsive styles & animations
├── js/
│   └── app.js          # Starfield, fireworks, constellation wishes, lanterns, lightbox & melody
└── assets/
    ├── photo1.svg      # Built-in fallback artwork for Photo 1
    ├── photo2.svg      # Built-in fallback artwork for Photo 2
    ├── photo3.svg      # Built-in fallback artwork for Photo 3
    ├── photo4.svg      # Built-in fallback artwork for Photo 4
    ├── moon-crest.svg  # Celestial crescent decorative artwork
    └── lantern.svg     # Glowing golden sky lantern artwork
```

## How to Add Your 3–4 Photographs

1. Rename your photographs to:
   - `photo1.jpg`
   - `photo2.jpg`
   - `photo3.jpg`
   - `photo4.jpg`
2. Place them inside the `assets/` folder.
3. No code changes are required — the site automatically loads your `.jpg` photos and only falls back to the decorative `.svg` artwork if a photo is missing.
   *(If you only want 3 photographs, remove the 4th `<figure class="photo-card ...">` block in `index.html`.)*

## Deploying Independently (Vercel / GitHub / Netlify)

1. Create a **new** GitHub repository (separate from any existing project).
2. Upload the contents of `celestial-birthday-website/` to that new repository.
3. Import the new repository into Vercel as a **new project** and deploy.
