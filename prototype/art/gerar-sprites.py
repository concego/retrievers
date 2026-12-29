#!/usr/bin/env python3
"""Gera os PNGs dos sprites dos Buscadores a partir das receitas SVG
de prototype/art/ — 8 direções por avatar, por rotação vetorial de
45° em 45° sobre a base (que olha para o SUL).

A rasterização usa a MESMA rota da Retro Forge:
retroforge.imagens.png_bytes (resvg se houver; senão librsvg do
sistema) — a função que o `gerar-sprites-palco` usa. O comando da
Forge em si só opera dentro dos projetos dela; aqui a fábrica entra
como biblioteca, e os ativos moram no repo do Retrievers.

Uso:  python3 prototype/art/gerar-sprites.py
Sai:  prototype/public/sprites/<avatar>-<direcao>.png (256x256)
"""
import re
import sys
from pathlib import Path

FORGE = Path.home() / "workspace" / "retro-forge"
sys.path.insert(0, str(FORGE))
from retroforge.imagens import png_bytes  # noqa: E402

ARTE = Path(__file__).resolve().parent
SAIDA = ARTE.parent / "public" / "sprites"
ALTURA = 256

AVATARES = ["human", "fox", "dwarf", "canary"]
# Rotação (graus, sentido horário na tela) a aplicar na base que olha
# para o sul, para a frente apontar na direção nomeada.
ROTACOES = {
    "s": 0, "sw": 45, "w": 90, "nw": 135,
    "n": 180, "ne": 225, "e": 270, "se": 315,
}


def girar(svg: str, graus: int) -> str:
    """Envolve o miolo do SVG num <g> rodado em volta do centro."""
    miolo = svg[svg.index(">") + 1: svg.rindex("</svg>")]
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">'
        f'<g transform="rotate({graus} 120 120)">{miolo}</g></svg>'
    )


def main() -> int:
    SAIDA.mkdir(parents=True, exist_ok=True)
    total = 0
    for avatar in AVATARES:
        fonte = (ARTE / f"{avatar}.svg").read_text(encoding="utf-8")
        for direcao, graus in ROTACOES.items():
            svg = fonte if graus == 0 else girar(fonte, graus)
            png = png_bytes(svg, ALTURA)
            if png is None:
                print(f"ERRO: sem rasterizador para {avatar}-{direcao}")
                return 1
            destino = SAIDA / f"{avatar}-{direcao}.png"
            destino.write_bytes(png)
            total += 1
            print(f"{destino.name}: {len(png)} bytes")
    print(f"OK: {total} sprites em {SAIDA}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
