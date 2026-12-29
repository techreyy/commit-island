# Commit Island

Ular di profil GitHub sudah biasa. Ini **island kecil yang mengambil kotak commit-mu** dan menyimpannya di badan, jadi badannya makin panjang.

![Contoh Commit Island](contoh/cyan.svg)

<sub>**English:** a GitHub Action that turns your contribution graph into an animated SVG. Set `bahasa: en` for English text.</sub>

## Cara pasang

1. Buka repo profilmu, yaitu repo yang namanya sama dengan akunmu.
2. Buat file `.github/workflows/island.yml`, lalu isi dengan ini:

```yaml
name: Commit Island

on:
  schedule:
    - cron: "0 */12 * * *"
  workflow_dispatch:
  push:
    branches: [main]

permissions:
  contents: write

jobs:
  island:
    runs-on: ubuntu-latest
    steps:
      - uses: techreyy/commit-island@v1
      - uses: crazy-max/ghaction-github-pages@v4
        with:
          target_branch: output
          build_dir: dist
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

3. Tambahkan baris ini di `README.md`, ganti `AKUNMU`:

```md
![Commit Island](https://raw.githubusercontent.com/AKUNMU/AKUNMU/output/island.svg)
```

Gambarnya muncul setelah workflow selesai, lalu diperbarui tiap 12 jam. Branch `output` akan ditimpa, jadi jangan dipakai untuk hal lain.

## Ganti warna

```yaml
      - uses: techreyy/commit-island@v1
        with:
          aksen: "#FFB86B"
          latar: "#1A1210"
```

![Contoh warna oranye](contoh/oranye.svg)

| Pilihan | Bawaan | Isi |
|---|---|---|
| `akun` | pemilik repo | Akun yang ditampilkan |
| `keluaran` | `dist/island.svg` | Lokasi file |
| `aksen` | `#7CF7FF` | Warna island dan kotak |
| `latar` | `#08161C` | Warna latar |
| `bahasa` | `id` | `id` atau `en` |

## Jalankan di laptop

Butuh Node.js 18 atau lebih baru, tanpa `npm install`.

```bash
GITHUB_TOKEN=token_kamu node island.mjs AKUNMU island.svg
```

Dibuat oleh [@techreyy_](https://www.tiktok.com/@techreyy_), pembuat [ReyLand](https://techreyy.github.io/ReyLand/).

## Lisensi

[MIT](LICENSE)
