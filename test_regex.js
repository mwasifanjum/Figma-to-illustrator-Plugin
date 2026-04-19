const tag = '<image id="image0_339_20412" width="2048" height="1366" xlink:href="data:image/png;base64,1234="/>';
const regex = /<image\b([^>]*\bid="([^"]+)"[^>]*)\bxlink:href="data:image\/([a-z+]+);base64,([^"]+)"([^>]*)(\/?>)/gi;
tag.replace(regex, function(match, g1, g2, g3) {
  console.log('Match: Yes');
  console.log('Group1 (before):', JSON.stringify(g1));
  console.log('Group2 (id):', JSON.stringify(g2));
  console.log('Group3 (mime):', JSON.stringify(g3));
});
