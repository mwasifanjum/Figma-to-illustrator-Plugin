var doc = app.documents.add();
var tf = doc.textFrames.add();
tf.contents = "Bold and Regular";
tf.textRange.characterAttributes.size = 20;
tf.textRange.characters[0].characterAttributes.size = 40; // Mixed size!
try {
    tf.textRange.characterAttributes.leading = 50; // Try setting leading on mixed!
    var f = new File(Folder.desktop + '/mixed_test.txt');
    f.open('w'); f.write('SUCCESS'); f.close();
} catch(e) {
    var f = new File(Folder.desktop + '/mixed_test.txt');
    f.open('w'); f.write('ERROR: ' + e); f.close();
}
