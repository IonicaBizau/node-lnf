// Dependencies
var Fs = require("fs")
  , Path = require("path")
  ;

/*!
 * tmpPath
 * Generates a temporary path in the same directory as `dstpath`.
 *
 * @name tmpPath
 * @function
 * @param {String} dstpath The destination path.
 * @return {String} The temporary path.
 */
function tmpPath(dstpath) {
    return Path.join(
        Path.dirname(dstpath)
      , "." + Path.basename(dstpath) + ".lnf-" + process.pid + "-" + Math.random().toString(36).slice(2)
    );
}

/*!
 * handler
 * Generates a `lnf` function.
 *
 * @name handler
 * @function
 * @param {Boolean} isSync A flag to indicate if the function should be sync or async.
 * @return {Function} The generated function.
 */
function handler(isSync) {
    /**
     * lnf
     * Creates or overrides a symlink.
     *
     * If `dstpath` does not exist, the symlink is created directly. If it
     * already exists, a new symlink is created at a temporary path in the
     * same directory and then renamed onto `dstpath`. The rename is atomic,
     * so `dstpath` never stops existing while it is being replaced (unlike
     * `unlink` + `symlink`).
     *
     * @name lnf
     * @function
     * @param {String} target The target file. The path is relative to the `dstpath`.
     * @param {String} dstpath The path where the symlinks will be created or overriden.
     * @param {String} type The symlink type.
     * @param {Function} callback The callback function
     * @return {undefined}
     */
    return function lnf (target, dstpath, type, callback) {

        if (typeof type === "function") {
            callback = type;
            type = undefined;
        }

        callback = callback || function (err) {
            if (err) { throw err; }
        };

        if (isSync) {
            try {
                Fs.symlinkSync(target, dstpath, type);
            } catch (err) {
                if (err.code !== "EEXIST") { return callback(err); }
                var tmp = tmpPath(dstpath);
                try {
                    Fs.symlinkSync(target, tmp, type);
                } catch (err) {
                    return callback(err);
                }
                try {
                    Fs.renameSync(tmp, dstpath);
                } catch (err) {
                    try { Fs.unlinkSync(tmp); } catch (e) {}
                    return callback(err);
                }
            }
            return callback(null);
        }

        Fs.symlink(target, dstpath, type, function (err) {
            if (!err || err.code !== "EEXIST") { return callback(err || null); }
            var tmp = tmpPath(dstpath);
            Fs.symlink(target, tmp, type, function (err) {
                if (err) { return callback(err); }
                Fs.rename(tmp, dstpath, function (err) {
                    if (!err) { return callback(null); }
                    Fs.unlink(tmp, function () {
                        callback(err);
                    });
                });
            });
        });
    };
}

// Create and export the functions
var Lnf = module.exports = handler(false);
Lnf.sync = handler(true);
