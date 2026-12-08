// Dependencies
var Lnf = require("../lib")
  , Assert = require("assert")
  , Fs = require("fs")
  , IsThere = require("is-there")
  ;

// Constants
const PATHS = {
      foo: __dirname + "/foo"
    , bar: __dirname + "/bar"
    }
  , SYM_PATH = __dirname + "/baz"
  , CONTENT = {
      foo: Fs.readFileSync(__dirname + "/foo", "utf-8")
    , bar: Fs.readFileSync(__dirname + "/bar", "utf-8")
    }
  ;

// Prepare the environment
if (IsThere.sync(SYM_PATH)) {
    Fs.unlinkSync(SYM_PATH);
}

// Async
it("should create the symlinks asynchronously", function (cb) {
    Lnf("foo", SYM_PATH, cb);
});

// Check content
it("should contain \"" + CONTENT.foo + "\" content", function (cb) {
    Assert.strictEqual(Fs.readFileSync(SYM_PATH, "utf-8"), CONTENT.foo);
    cb();
});

// Sync
it("should create the symlinks synchronously", function (cb) {
    Lnf.sync("bar", SYM_PATH);
    cb();
});

// Check content
it("should contain \"" + CONTENT.foo + "\" content", function (cb) {
    Assert.strictEqual(Fs.readFileSync(SYM_PATH, "utf-8"), CONTENT.bar);
    cb();
});

// Atomic replacement
it("should replace an existing symlink without leaving temporary files", function (cb) {
    Lnf("foo", SYM_PATH, function (err) {
        if (err) { return cb(err); }
        Assert.strictEqual(Fs.readlinkSync(SYM_PATH), "foo");
        Assert.deepStrictEqual(Fs.readdirSync(__dirname).filter(function (c) {
            return /\.lnf-/.test(c);
        }), []);
        cb();
    });
});

it("should replace a symlink pointing to a directory (not create a link inside it)", function () {
    var dir = __dirname + "/tmp-dir"
      , dirLink = __dirname + "/dir-link"
      ;
    try { Fs.unlinkSync(dirLink); } catch (e) {}
    try { Fs.mkdirSync(dir); } catch (e) {}
    Lnf.sync("tmp-dir", dirLink);
    Lnf.sync("foo", dirLink);
    Assert.strictEqual(Fs.readlinkSync(dirLink), "foo");
    Assert.deepStrictEqual(Fs.readdirSync(dir), []);
    Fs.unlinkSync(dirLink);
    Fs.rmdirSync(dir);
});

it("should pass non-EEXIST errors to the callback", function (cb) {
    Lnf("foo", __dirname + "/missing-dir/baz", function (err) {
        Assert.strictEqual(err && err.code, "ENOENT");
        cb();
    });
});

it("should never unlink the existing destination while replacing it", function (cb) {
    var unlink = Fs.unlink
      , unlinkSync = Fs.unlinkSync
      , removed = []
      ;
    Fs.unlink = function (p) { removed.push(p); return unlink.apply(Fs, arguments); };
    Fs.unlinkSync = function (p) { removed.push(p); return unlinkSync.apply(Fs, arguments); };
    function restore() { Fs.unlink = unlink; Fs.unlinkSync = unlinkSync; }
    Lnf.sync("bar", SYM_PATH);
    Lnf("foo", SYM_PATH, function (err) {
        restore();
        if (err) { return cb(err); }
        Assert.deepStrictEqual(removed, []);
        Assert.strictEqual(Fs.readlinkSync(SYM_PATH), "foo");
        cb();
    });
});
