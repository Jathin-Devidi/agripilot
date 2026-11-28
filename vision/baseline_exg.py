"""
Baseline Excess Green (ExG) vegetation index implementation.
"""
import numpy as np
from PIL import Image

def compute_exg(image: Image.Image) -> np.ndarray:
    """Calculate the ExG index for an RGB *image*.

    Returns a ``float32`` NumPy array of shape (H, W).
    """
    if image.mode != "RGB":
        image = image.convert("RGB")
    arr = np.asarray(image).astype(np.float32)
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    return 2 * g - r - b

def exg_mask(exg: np.ndarray, thresh: float = 0.0) -> np.ndarray:
    """Binary mask where ``exg > thresh``. Output dtype is ``uint8`` (0 or 255)."""
    mask = (exg > thresh).astype(np.uint8) * 255
    return mask
