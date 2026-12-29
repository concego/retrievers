#!/usr/bin/env python3
"""Gera os PNGs dos sprites dos Buscadores a partir das receitas SVG
de prototype/art/ — o CONJUNTO DE VISTAS clássico: três desenhos por
avatar (frente, costas e perfil) cobrindo as 8 direções do facing.

    frente  (<avatar>-front.svg)   -> sul        (<avatar>-s.png)
    costas  (<avatar>-back.svg)    -> norte      (<avatar>-n.png)
    perfil  (<avatar>-profile.svg) -> leste      (<avatar>-e.png)
    perfil ESPELHADO               -> oeste      (<avatar>-w.png)

O oeste NÃO tem receita própria: ele é o espelho do perfil, e o
espelho tem que ser EXATO, pixel a pixel. A primeira tentativa foi
espelhar o VETOR (um <g> com scale(-1,1) no miolo do SVG) — a
doutrina herdada das rotações do modelo anterior. Medido: o
librsvg NÃO rasteriza o vetor espelhado como o espelho exato do
raster original — ~3-4% dos pixels diferem (a geometria confere:
a caixa de contorno espelha perfeita; a diferença é a franja do
antialiasing, que não é simétrica, mais um punhado de pixels de
gradiente). Como espelhar um raster na horizontal é operação SEM
PERDA (nenhuma interpolação — os pixels só trocam de ordem, ao
contrário da rotação de raster, que borra), o gerador rasteriza o
perfil e espelha o PNG do leste: o oeste sai o espelho exato do
leste por construção, e o desenho continua nascendo só da receita
do perfil. As diagonais NÃO têm PNG próprio: quem as resolve é o
sprites.js, mapeando cada diagonal pra vista cardeal mais próxima
(n/ne/nw -> costas; s/se/sw -> frente).

A rasterização usa a MESMA rota da Retro Forge:
retroforge.imagens.png_bytes (resvg se houver; senão librsvg do
sistema) — a função que o `gerar-sprites-palco` usa. O comando da
Forge em si só opera dentro dos projetos dela; aqui a fábrica entra
como biblioteca, e os ativos moram no repo do Retrievers.

Uso:  python3 prototype/art/gerar-sprites.py
Sai:  prototype/public/sprites/<avatar>-<vista>.png (256x256),
      4 por avatar, 16 no total. Os PNGs diagonais do modelo de
      rotação anterior são REMOVIDOS da saída.
"""
import sys
from pathlib import Path

FORGE = Path.home() / "workspace" / "retro-forge"
sys.path.insert(0, str(FORGE))
from retroforge.imagens import png_bytes  # noqa: E402

ARTE = Path(__file__).resolve().parent
SAIDA = ARTE.parent / "public" / "sprites"
ALTURA = 256

AVATARES = ["human", "fox", "dwarf", "canary"]
# As diagonais do modelo de rotação, aposentadas: o gerador as apaga
# da saída pra nenhum arquivo velho sobreviver ao modelo novo.
DIAGONAIS = ["ne", "se", "sw", "nw"]


def espelhar_png(png: bytes) -> bytes:
    """O espelho horizontal EXATO de um PNG (operação sem perda:
    os pixels só trocam de ordem, sem interpolação)."""
    import io

    from PIL import Image

    img = Image.open(io.BytesIO(png)).transpose(Image.FLIP_LEFT_RIGHT)
    saida = io.BytesIO()
    img.save(saida, format="PNG")
    return saida.getvalue()


def rasterizar(svg: str, destino: Path) -> bytes | None:
    png = png_bytes(svg, ALTURA)
    if png is None:
        print(f"ERRO: sem rasterizador para {destino.name}")
        return None
    destino.write_bytes(png)
    print(f"{destino.name}: {len(png)} bytes")
    return png


def main() -> int:
    SAIDA.mkdir(parents=True, exist_ok=True)
    total = 0
    for avatar in AVATARES:
        frente = (ARTE / f"{avatar}-front.svg").read_text(encoding="utf-8")
        costas = (ARTE / f"{avatar}-back.svg").read_text(encoding="utf-8")
        perfil = (ARTE / f"{avatar}-profile.svg").read_text(encoding="utf-8")
        for vista, svg in {"s": frente, "n": costas, "e": perfil}.items():
            png = rasterizar(svg, SAIDA / f"{avatar}-{vista}.png")
            if png is None:
                return 1
            total += 1
            if vista == "e":
                # O oeste: o espelho exato do leste, sem perda.
                oeste = SAIDA / f"{avatar}-w.png"
                oeste.write_bytes(espelhar_png(png))
                print(f"{oeste.name}: espelho exato do leste")
                total += 1
        for diagonal in DIAGONAIS:
            velho = SAIDA / f"{avatar}-{diagonal}.png"
            if velho.exists():
                velho.unlink()
                print(f"removido (modelo antigo): {velho.name}")
    print(f"OK: {total} sprites em {SAIDA}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
