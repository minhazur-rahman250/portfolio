# Application design

- **Astro, one page, no framework.** A portfolio is mostly text. Only the dots need script.
- **Own WebGL2 code instead of a 3D library.** One draw call with 16,516 points needs about 100 lines and saves a large download.
- **Dots are made at build time** and stored as 8 bytes each. The first picture is about 130 KB. The others load later.
- **Dots are sorted loosely by position**, so neighbours fly together.
- **A slot per scene.** The script reads slot positions from the page, so the same code works on phones and desktops.
