/* Màn hình điện thoại thấp (dưới 700 px): cho trang rộng cao hơn rồi thu lại vừa khít, để trò chơi không bị cắt mất nút. */
(() => {
  const meta = document.querySelector('meta[name=viewport]'), BASE = 'width=device-width,initial-scale=1';
  if (!meta || !matchMedia('(pointer:coarse)').matches) return;
  let wide = 0;
  const fit = () => {
    const w = screen.width, h = Math.min(screen.height, window.outerHeight || 1e4);
    if (w === wide) return; wide = w; // chỉ tính lại khi xoay máy, không tính khi bàn phím bật lên
    meta.content = BASE;
    requestAnimationFrame(() => {
      const real = innerHeight || h, k = Math.max(.8, Math.min(1, real / 700));
      if (w < 600 && w < real && k < 1) { const z = `${k.toFixed(4)}`; meta.content = `width=${Math.ceil(w / k)},initial-scale=${z},minimum-scale=${z},maximum-scale=${z}`; }
    });
  };
  fit(); addEventListener('resize', fit);
})();
