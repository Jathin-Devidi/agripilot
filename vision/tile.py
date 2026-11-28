"""
Utility functions for tiling aerial images using NumPy arrays.
"""
import numpy as np
from typing import List, Tuple

def tile_image(array: np.ndarray, tile_size: int = 256, overlap: int = 32) -> List[Tuple[np.ndarray, Tuple[int, int]]]:
    """Split a 2‑D or 3‑D image array into overlapping square tiles.

    Parameters
    ----------
    array: np.ndarray – shape (H, W) for grayscale or (H, W, C) for color.
    tile_size: int – size of each square tile (pixels).
    overlap: int – number of pixels each tile overlaps its neighbours.

    Returns
    -------
    List of ``(tile, (x_offset, y_offset))`` where offsets are the top‑left
    coordinates of the tile in the original image.
    """
    if tile_size <= overlap:
        raise ValueError("tile_size must be larger than overlap")
    h, w = array.shape[:2]
    step = tile_size - overlap
    tiles: List[Tuple[np.ndarray, Tuple[int, int]]] = []
    for y in range(0, h, step):
        for x in range(0, w, step):
            right = min(x + tile_size, w)
            bottom = min(y + tile_size, h)
            left = max(right - tile_size, 0)
            top = max(bottom - tile_size, 0)
            tile = array[top:bottom, left:right].copy()
            tiles.append((tile, (left, top)))
    return tiles

def stitch_tiles(tiles: List[Tuple[np.ndarray, Tuple[int, int]]], canvas_size: Tuple[int, int]) -> np.ndarray:
    """Reconstruct an image from ``tiles`` produced by ``tile_image``.
    Overlap regions are overwritten by later tiles – sufficient for unit tests.
    """
    h, w = canvas_size
    if len(tiles) == 0:
        raise ValueError("No tiles to stitch")
    # Determine number of channels from first tile
    sample = tiles[0][0]
    if sample.ndim == 2:
        canvas = np.zeros((h, w), dtype=sample.dtype)
    else:
        channels = sample.shape[2]
        canvas = np.zeros((h, w, channels), dtype=sample.dtype)
    for tile, (x, y) in tiles:
        th, tw = tile.shape[:2]
        canvas[y:y+th, x:x+tw] = tile
    return canvas
