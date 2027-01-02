"""Rearranges the room's mesh so the host's compression works better. Nothing is rounded: room.ts puts it back exactly.
Each number is stored as the step from the one before it, and the bytes are grouped by kind."""
import numpy as np

def zigzag(x):
    x = x.astype('i2')
    return ((x << 1) ^ (x >> 15)).view('<u2')

def squeeze(raw, count):
    """raw: count vertices of 16 bytes (place 3x16, spare 16, uv 2x16, light 4x8), then 32-bit indices"""
    wide = np.frombuffer(raw[:count * 16], '<u2').reshape(count, 8)
    light = np.frombuffer(raw[:count * 16], 'u1').reshape(count, 16)[:, 12:]
    index = np.frombuffer(raw[count * 16:], '<u4').astype('i8')
    assert (light[:, 3] == 255).all()
    at = zigzag(np.diff(wide[:, [0, 1, 2, 4, 5]], axis=0, prepend=np.zeros((1, 5), 'u2')).astype('u2'))
    step = np.diff(index, prepend=0)
    step = np.where(step < 0, -2 * step - 1, 2 * step)
    assert step.max() < 1 << 24
    return b''.join([
        (at & 255).astype('u1').T.tobytes(), (at >> 8).astype('u1').T.tobytes(),
        np.diff(light[:, :3], axis=0, prepend=np.zeros((1, 3), 'u1')).astype('u1').T.tobytes(),
        *[(step >> s & 255).astype('u1').tobytes() for s in (0, 8, 16)]])
