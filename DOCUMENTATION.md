## Documentation

You can see below the API reference of this module.

### `lnf(target, dstpath, type, callback)` <sup><small><kbd>function</kbd></small></sup>

Creates or overrides a symlink.

If `dstpath` does not exist, the symlink is created directly. If it already exists, a new symlink is created at a temporary path in the same directory and then renamed onto `dstpath`. The rename is atomic, so `dstpath` never stops existing while it is being replaced (unlike `unlink` + `symlink`).

#### Params
- **String** `target`: The target file. The path is relative to the `dstpath`.
- **String** `dstpath`: The path where the symlinks will be created or overriden.
- **String** `type`: The symlink type.
- **Function** `callback`: The callback function

