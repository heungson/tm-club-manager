const PptxGenJS = require('pptxgenjs');

const stage = require('node:path').join(__dirname, 'clubhouse.png');

async function writeDeck(deck, filename) {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE';
  pptx.author = 'Dongtan Toastmasters';
  pptx.title = `Dongtan Toastmasters · Meeting #${deck.number}`;
  pptx.theme = { headFontFace: 'Montserrat', bodyFontFace: 'Source Sans 3', lang: 'en-US' };
  deck.slides.forEach((source, index) => {
    const slide = pptx.addSlide();
    const cover = !source.media && ['Welcome', 'Debate', 'Closing'].includes(source.name);
    const color = cover ? 'E5EED3' : ['Prepared speech', 'Meeting roles'].includes(source.name) ? 'EEE5FA'
      : source.name.startsWith('Table Topics') || source.name === 'Word and quote' ? 'FFDFCC' : 'FFF6DD';
    slide.background = { color };
    const rect = (x, y, w, h, color) => slide.addShape(pptx.ShapeType.rect, { x, y, w, h, line: { transparency: 100 }, fill: { color } });
    rect(0, 0, 13.334, .225, '235432');
    if (cover) slide.addImage({ path: stage, x: 7.2, y: .85, w: 5.73, h: 5.73, altText: 'Dongtan Toastmasters clubhouse stage' });
    const width = source.media || cover ? 5.96 : 11.46;
    const lines = source.name === 'Welcome' ? [source.lines.join('   ·   ')] : source.lines;
    const dense = lines.length > 5;
    const titleHeight = source.question ? 3.95 : dense ? 1 : 1.6;
    const start = source.question || dense ? 1.4 : lines.length > 2 ? 1.7 : 2.25;
    const text = (value, y, h, fontSize, style = {}) => slide.addText(value, { x: .93, y, w: width, h, fontSize, color: '1C3E26', margin: 0, fit: 'shrink', ...style });
    text('DONGTAN TOASTMASTERS', .72, .3, 15, { w: 6.2, charSpacing: 2, bold: true });
    rect(.93, start + .13, .53, .035, '73451F');
    text(source.name.toUpperCase(), start, .3, 15, { x: 1.65, w: width - .72, charSpacing: 1.8, color: '73451F', bold: true });
    text(source.title, start + .4, titleHeight, cover ? 56 : source.media || dense ? 43 : 62, { fontFace: 'Montserrat', bold: true, valign: 'middle' });
    const body = start + .45 + titleHeight;
    if (lines.length) text(lines.join('\n'), body, 6.35 - body, dense ? 19 : 25, { valign: 'top' });
    if (source.media) {
      slide.addImage({ data: source.media, x: 7.47, y: 1.35, w: 4.93, h: 4.95, sizing: { type: source.image?.fit === 'contain' ? 'contain' : 'cover', w: 4.93, h: 4.95 }, altText: source.image?.alt || source.name });
    }
    if (source.name !== 'Welcome') text(`MEETING #${deck.number}  /  ${String(index + 1).padStart(2, '0')}`, 6.68, .26, 13, { color: '41634B', charSpacing: 1 });
    slide.addNotes(source.cue);
  });
  await pptx.writeFile({ fileName: filename });
}

module.exports = { writeDeck };
