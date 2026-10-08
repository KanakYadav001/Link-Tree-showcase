/**
 * Placeholder handler for routes that are wired but not yet built. Delete the
 * call site and replace with a real controller as each module gets implemented
 * — this exists so the route tree and middleware chain are correct on day one.
 */
function notImplemented(label) {
  return (req, res) => {
    res.status(501).json({ message: `Not implemented yet: ${label}` });
  };
}

module.exports = { notImplemented };
