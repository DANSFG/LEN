/* Máy Android cũ thiếu các emoji đời mới (hiện ô vuông trống). Nhận ra chúng để thay bằng hình khác hoặc thẻ nghĩa. */
const NEW_EMOJI = /[\u{1F6D5}-\u{1F6DF}\u{1F6F9}-\u{1F6FF}\u{1F7E0}-\u{1F7FF}\u{1F90C}-\u{1F90F}\u{1F91F}\u{1F928}-\u{1F92F}\u{1F931}\u{1F932}\u{1F93F}\u{1F94C}-\u{1F94F}\u{1F95F}-\u{1F97F}\u{1F992}-\u{1F9FF}\u{1FA70}-\u{1FAFF}]/u;
const ALT_EMOJI = { '🧩': '🎲', '🧭': '🗺️', '🪢': '🔗', '🪁': '🎈', '🥤': '🍹', '🪙': '💰', '🪲': '🐞', '🧐': '🤔', '🧺': '📦', '🦘': '🐰', '🤿': '🐠', '🛗': '🚪', '🪜': '🏠', '🧒': '👦', '🧑‍⚕️': '👨', '🧑': '👦', '🧔': '👨', '👩‍🦰': '👩', '🧑‍🍳': '👨', '🧱': '🏠', '🧊': '❄️', '🦓': '🐴' };
const canShow = (() => {
  const seen = new Map(), cv = document.createElement('canvas'); cv.width = 40; cv.height = 28;
  const g = cv.getContext('2d', { willReadFrequently: true });
  if (!g) return () => true;
  g.font = '20px sans-serif'; g.textBaseline = 'middle';
  const draw = ch => { g.clearRect(0, 0, 40, 28); g.fillText(ch, 2, 14); return g.getImageData(0, 0, 40, 28).data; };
  const box = draw('\u{1FFFE}').slice(), one = g.measureText('😀').width;
  return ch => {
    if (!NEW_EMOJI.test(ch)) return true;
    if (!seen.has(ch)) {
      // Hình ghép mà máy không hiểu thì hiện thành hai, ba hình rời: rộng hơn hẳn một hình.
      let ok = g.measureText(ch).width < one * 1.4;
      if (ok) { const d = draw(ch); ok = d.some((v, i) => i % 4 < 2 && d[i - i % 4 + 3] && Math.abs(v - d[i + 1]) > 8) || d.some((v, i) => v !== box[i]); }
      seen.set(ch, ok);
    }
    return seen.get(ch);
  };
})();
