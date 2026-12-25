const Mn = /* @__PURE__ */ Symbol("$state"), gl = /* @__PURE__ */ Symbol("component"), Oo = /* @__PURE__ */ Symbol("legacy props"), ml = /* @__PURE__ */ Symbol("attributes"), ts = /* @__PURE__ */ Symbol("class"), rs = /* @__PURE__ */ Symbol("style"), ns = /* @__PURE__ */ Symbol("text"), Na = /* @__PURE__ */ Symbol("form reset");
const Io = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml")
), Ua = 3, ja = 8, $o = 1, Mo = 2, bl = 4, zo = 8, Lo = 16, xl = 1, El = "[", wl = "[!", as = "[?", bs = "]", Bn = {}, br = /* @__PURE__ */ Symbol("uninitialized"), Bo = "http://www.w3.org/1999/xhtml", yl = !1;
function Po() {
  console.warn("https://svelte.dev/e/derived_inert");
}
function mi(e) {
  console.warn("https://svelte.dev/e/hydration_mismatch");
}
function Vo() {
  console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function Yo() {
  console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
let De = !1;
function un(e) {
  De = e;
}
let Fe;
function Or(e) {
  if (e === null)
    throw mi(), Bn;
  return Fe = e;
}
function bi() {
  return Or(/* @__PURE__ */ pn(Fe));
}
function g(e) {
  if (De) {
    if (/* @__PURE__ */ pn(Fe) !== null)
      throw mi(), Bn;
    Fe = e;
  }
}
function Fn(e = 1) {
  if (De) {
    for (var t = e, n = Fe; t--; )
      n = /** @type {TemplateNode} */
      /* @__PURE__ */ pn(n);
    Fe = n;
  }
}
function is(e = !0) {
  for (var t = 0, n = Fe; ; ) {
    if (_n(n) === ja) {
      var a = Qn(n) ?? "";
      if (a === bs) {
        if (t === 0) return n;
        t -= 1;
      } else (a === El || a === wl || // "[?" followed by the serialized error, for failed boundaries
      a.startsWith(as) || // "[1", "[2", etc. for if blocks
      a[0] === "[" && !isNaN(Number(a.slice(1)))) && (t += 1);
    }
    var i = (
      /** @type {TemplateNode} */
      /* @__PURE__ */ pn(n)
    );
    e && Ls(n), n = i;
  }
}
function xs(e) {
  if (!e || _n(e) !== ja)
    throw mi(), Bn;
  return Qn(e) ?? "";
}
var Ga = Array.isArray, Uo = Array.prototype.indexOf, fa = Array.prototype.includes, xi = Array.from, oi = Object.keys, Ma = Object.defineProperty, In = Object.getOwnPropertyDescriptor, kl = Object.getOwnPropertyDescriptors, Tl = Object.prototype, jo = Array.prototype, Ei = Object.getPrototypeOf, Ps = Object.isExtensible;
const Rl = () => {
};
function Go(e) {
  for (var t = 0; t < e.length; t++)
    e[t]();
}
function Ho() {
  var e, t, n = new Promise((a, i) => {
    e = a, t = i;
  });
  return { promise: n, resolve: e, reject: t };
}
function Cl(e, t) {
  if (Array.isArray(e))
    return e;
  if (!(Symbol.iterator in Object(e))) {
    const a = Math.min(
      t,
      /** @type {ArrayLike<T>} */
      e.length
    );
    return Array.from({ length: a }, (i, s) => (
      /** @type {ArrayLike<T>} */
      e[s]
    ));
  }
  const n = [];
  for (
    const a of
    /** @type {Iterable<T>} */
    e
  )
    if (n.push(a), n.length === t) break;
  return n;
}
function qo(e) {
  var t = Xe;
  if (t === null)
    return e;
  if ((t.f & 32768) === 0 && (t.f & 4) === 0)
    throw e;
  wi(e, t);
}
function wi(e, t) {
  if (e === Bn)
    throw e;
  if (!(t !== null && (t.f & 16384) !== 0)) {
    for (; t !== null; ) {
      if ((t.f & 128) !== 0 && (t.f & 33570816) === 0) {
        if ((t.f & 32768) === 0)
          throw e;
        try {
          t.b.error(e);
          return;
        } catch (n) {
          e = n;
        }
      }
      t = t.parent;
    }
    throw e;
  }
}
function Ko(e) {
  throw new Error("https://svelte.dev/e/lifecycle_outside_component");
}
function Wo(e, t, n) {
  throw new Error("https://svelte.dev/e/each_key_duplicate");
}
function Zo(e) {
  throw new Error("https://svelte.dev/e/effect_in_teardown");
}
function Jo() {
  throw new Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function Xo(e) {
  throw new Error("https://svelte.dev/e/effect_orphan");
}
function Qo() {
  throw new Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function eu() {
  throw new Error("https://svelte.dev/e/hydration_failed");
}
function Al() {
  throw new Error("https://svelte.dev/e/invalid_bundler_config");
}
function tu() {
  throw new Error("https://svelte.dev/e/state_descriptors_fixed");
}
function ru() {
  throw new Error("https://svelte.dev/e/state_prototype_fixed");
}
function nu() {
  throw new Error("https://svelte.dev/e/state_unsafe_mutation");
}
function au() {
  throw new Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
let Es = !1, iu = !1, ws = !1, xr = null;
function ui(e) {
  xr = e;
}
function Ha(e, t = !1, n) {
  xr = {
    p: xr,
    i: !1,
    c: null,
    e: null,
    s: e,
    x: null,
    r: (
      /** @type {Effect} */
      Xe
    ),
    l: null
  };
}
function qa(e) {
  var t = (
    /** @type {ComponentContext} */
    xr
  ), n = t.e;
  if (n !== null) {
    t.e = null;
    for (var a of n)
      Ll(a);
  }
  return e !== void 0 && (t.x = e), t.i = !0, xr = t.p, ys(e);
}
function ys(e = {}) {
  return Ma(e, gl, { value: !0 }), e;
}
function Sl() {
  return !0;
}
let Wn = [];
function Dl() {
  var e = Wn;
  Wn = [], Go(e);
}
function oa(e) {
  if (Wn.length === 0 && !Oa) {
    var t = Wn;
    queueMicrotask(() => {
      t === Wn && Dl();
    });
  }
  Wn.push(e);
}
function su() {
  for (; Wn.length > 0; )
    Dl();
}
function Nl(e) {
  return e === this.v;
}
function Fl(e, t) {
  return e != e ? t == t : e !== t || e !== null && typeof e == "object" || typeof e == "function";
}
function Ol(e) {
  return !Fl(e, this.v);
}
const lu = [];
function ou(e, t = !1, n = !1) {
  return ni(e, /* @__PURE__ */ new Map(), "", lu, null, n);
}
function ni(e, t, n, a, i = null, s = !1) {
  if (typeof e == "object" && e !== null) {
    var l = t.get(e);
    if (l !== void 0) return l;
    if (e instanceof Map) return (
      /** @type {Snapshot<T>} */
      new Map(e)
    );
    if (e instanceof Set) return (
      /** @type {Snapshot<T>} */
      new Set(e)
    );
    if (Ga(e)) {
      var u = (
        /** @type {Snapshot<any>} */
        Array(e.length)
      );
      t.set(e, u), i !== null && t.set(i, u);
      for (var f = 0; f < e.length; f += 1) {
        var d = e[f];
        f in e && (u[f] = ni(d, t, n, a, null, s));
      }
      return u;
    }
    if (Ei(e) === Tl) {
      u = {}, t.set(e, u), i !== null && t.set(i, u);
      for (var p of Object.keys(e))
        u[p] = ni(
          // @ts-expect-error
          e[p],
          t,
          n,
          a,
          null,
          s
        );
      return u;
    }
    if (e instanceof Date)
      return e.getTime(), /** @type {Snapshot<T>} */
      structuredClone(e);
    if (typeof /** @type {T & { toJSON?: any } } */
    e.toJSON == "function" && !s)
      return ni(
        /** @type {T & { toJSON(): any } } */
        e.toJSON(),
        t,
        n,
        a,
        // Associate the instance with the toJSON clone
        e
      );
  }
  if (e instanceof EventTarget)
    return (
      /** @type {Snapshot<T>} */
      e
    );
  try {
    return (
      /** @type {Snapshot<T>} */
      structuredClone(e)
    );
  } catch {
    return (
      /** @type {Snapshot<T>} */
      e
    );
  }
}
let Il = null;
function uu(e, t, n, a) {
  var i = t.map(yi);
  {
    a(i);
    return;
  }
}
function du(e) {
  for (; e.merged !== null; ) e = e.merged;
  return e;
}
const fu = -7169;
function Tr(e, t) {
  e.f = e.f & fu | t;
}
function Ka(e) {
  (e.f & 512) !== 0 || e.edges === null ? Tr(e, 1024) : Tr(e, 4096);
}
// @__NO_SIDE_EFFECTS__
function yi(e) {
  var t = 2050;
  return Xe !== null && (Xe.f |= 524288), {
    ctx: xr,
    deps: null,
    dv: null,
    edges: null,
    effects: null,
    equals: Nl,
    f: t,
    fn: e,
    reactions: null,
    rv: 0,
    v: (
      /** @type {V} */
      br
    ),
    wv: 0,
    parent: Xe,
    ac: null
  };
}
const Vs = /* @__PURE__ */ Symbol("obsolete");
// @__NO_SIDE_EFFECTS__
function xe(e) {
  const t = /* @__PURE__ */ yi(e);
  return ql(t), t;
}
// @__NO_SIDE_EFFECTS__
function cu(e) {
  const t = /* @__PURE__ */ yi(e);
  return t.equals = Ol, t;
}
function vu(e) {
  var t = e.effects;
  if (t !== null) {
    e.effects = null;
    for (var n = 0; n < t.length; n += 1)
      Hr(
        /** @type {Effect} */
        t[n]
      );
  }
}
function ki(e) {
  var t = Xe, n = e.parent;
  if (!Tn && n !== null && e.v !== br && // if it was never evaluated before, it's guaranteed to fail downstream, so we try to execute instead
  (n.f & 24576) !== 0)
    return Po(), Ka(e), e.v;
  Pn(n);
  try {
    return vu(e), Jl(e);
  } finally {
    Pn(t);
  }
}
function za(e) {
  var t = (
    /** @type {Derived} */
    e
  );
  if (Os(t)) {
    var n = dr?.records, a = n?.get(t);
    a !== void 0 && hi(a.deps, a.dv) ? (n.delete(t), eo(t, a)) : ki(t);
  }
}
function di(e) {
  var t = (
    /** @type {Map<Derived, Derived | DerivedRecord | BatchValue>} */
    Zn
  ), n = t.get(e);
  if (n !== void 0 || Gr !== null && (e.f & 512) === 0 && (n = Ou(e), n !== void 0))
    return n;
  var a = Ba, i = (
    /** @type {Batch} */
    dr
  ), s = (
    /** @type {Map<Value, BatchValue>} */
    _t.get(e)
  ), l = s ?? e, u = s === void 0 ? (e.f & 67108864) !== 0 : s.assigned, f = (
    /** @type {DerivedRecord | undefined} */
    i.get_record(e)
  );
  return u && !Fs((f ?? e).deps, l.wv) ? n = l : f !== void 0 && hi(f.deps, f.dv) ? n = f : s === void 0 && !u && e.dv !== null && hi(e.deps, e.dv) ? n = e : (ki(e), n = /** @type {DerivedRecord | undefined} */
  i.records?.get(e) ?? e), (e.f & 512) !== 0 ? t.set(e, n) : Gr !== null && Iu(e, n, a), n;
}
function pu(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      (t.teardown || (t.f & 134217728) !== 0) && (t.teardown?.(), t.fn !== null && (t.teardown = Rl), Is(t), Cs(t));
}
function $l(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      t.teardown && t.fn !== null && Pa(t);
}
function fi(e, t) {
  var n = {
    f: 0,
    v: e,
    reactions: null,
    equals: Nl,
    rv: 0,
    wv: 0
  };
  return n;
}
// @__NO_SIDE_EFFECTS__
function N(e, t) {
  const n = fi(e);
  return ql(n), n;
}
// @__NO_SIDE_EFFECTS__
function Ml(e, t = !1, n = !0) {
  const a = fi(e);
  return t || (a.equals = Ol), a;
}
function Fa(e) {
  Ye !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
  // to ensure we error if state is set inside an inspect effect
  (!tn || (Ye.f & 131072) !== 0) && Sl() && (Ye.f & 4325394) !== 0 && (dn === null || !dn.has(e)) && nu();
}
function v(e, t, n = !1) {
  return Fa(e), On(e, t, n);
}
function On(e, t, n = !1) {
  let a = n ? ar(t) : t;
  return ci(e, a, $a);
}
function _u(e, t) {
  return Fa(e), ci(e, t, $a);
}
function ci(e, t, n = null) {
  var a = e.equals(t) && (e.f & 8388608) === 0, i = _t?.get(e);
  if (!a || i !== void 0 && (i.e || !e.equals.call(i, t))) {
    var s = nn.ensure();
    (e.f & 67110914) === 2050 && ki(
      /** @type {Derived} */
      e
    ), s.capture(e, t, a, !1, n), Xe !== null && (Xe.f & 1024) !== 0 && (Xe.f & 96) === 0 && (Ur === null ? Nu([e]) : Ur.push(e));
  } else Tn && zl(e);
  return t;
}
function jr(e, t = 1) {
  var n = r(e), a = t === 1 ? n++ : n--;
  return _u(e, n), a;
}
function Ys(e) {
  On(e, e.v + 1);
}
let zn = null, na = null, pt = null, ei = null, Pt = null;
function ss(e) {
  Pt = e;
}
function vi(e) {
  var t = Pt = {
    reverted_values: new Map(Pt?.reverted_values),
    derived_cache: /* @__PURE__ */ new Map(),
    parent: Pt
  };
  for (const [n, a] of e ?? []) t.reverted_values.set(n, a);
  return t;
}
function zl(e) {
  for (var t = Pt; t !== null; t = t.parent)
    t.reverted_values.delete(e), t.derived_cache.clear();
}
let _t = null, Zn = null, dr = null, ls = null;
var Li = /* @__PURE__ */ new Set();
let Oa = !1, Ia = null, $a = null;
var Us = 0, Kn = null, Bi = 0;
let hu = 1, Pi = null, js = 0;
const os = [], pi = [];
function gu(e) {
  for (let t = pi.length - 1; t >= 0; t--)
    e.wv >= pi[t] && os[t].push(e);
}
class nn {
  id = hu++;
  /** True as soon as `#process` was called */
  started = !1;
  linked = !0;
  /** @type {Batch | null} */
  prev = null;
  /** @type {Batch | null} */
  next = null;
  /** @type {Map<Effect, ReturnType<typeof deferred<any>>>} */
  async_deriveds = /* @__PURE__ */ new Map();
  /**
   * The current values (and their versions) of any sources that are updated in this batch,
   * including deriveds that were overridden via assignment — until it commits them (see `#commit`).
   * Its keys are those of `this.previous`, plus the sources this batch gave their first value. `e` says whether
   * the value is an error
   * @type {Map<Value, BatchValue>}
   */
  current = /* @__PURE__ */ new Map();
  /**
   * The values (and their versions) of any sources that are updated in this batch _before_ those updates took place.
   * For a derived, `assigned` says whether its value before was assigned, too (otherwise it was computed).
   * A source that this batch gave its first value (e.g. an async expression that resolved for the first time) has
   * no entry: there's no value from before it, so other views can't undo the write, and teardowns don't revert it.
   * @type {Map<Value, BatchValue>}
   */
  previous = /* @__PURE__ */ new Map();
  /**
   * Results of reactions that belong to this batch rather than to the real world:
   * deriveds evaluated in this batch's view of the world with values that are not the
   * latest ones, and block/async effects that ran while this batch was processed.
   * Effect records become global state when the batch commits (see `promote_record`)
   * @type {Map<Reaction, BatchRecord> | null}
   */
  records = null;
  /**
   * Earlier batches whose changes are part of this batch's view of the world, because
   * they intersect with it (this batch will be merged into them, see `#merge`)
   * @type {Batch[]}
   */
  folded = [];
  /**
   * When the batch is committed (and the DOM is updated), we need to remove old branches
   * and append new ones by calling the functions added inside (if/each/key/etc) blocks.
   * Each callback maps to the writes that apply in the teardowns it causes, if it was added
   * while block effects re-ran eagerly (see `eager_block_writes`)
   * @type {Map<(batch: Batch) => void, Map<Value, BatchValue> | null> | null}
   */
  #e = null;
  /**
   * If a fork is discarded, we need to destroy any effects that are no longer needed
   * (see `#commit_callbacks`)
   * @type {Map<(batch: Batch) => void, Map<Value, BatchValue> | null> | null}
   */
  #r = null;
  /**
   * Async effects that are currently in flight
   * @type {Map<Effect, number>}
   */
  #t = /* @__PURE__ */ new Map();
  /**
   * Effects whose async work settled, waiting to be removed from `#pending`
   * when this batch starts processing (so another batch flushing first doesn't
   * treat this batch's boundary work as rendered before it flushes)
   * @type {Effect[]}
   */
  #a = [];
  /**
   * A deferred that resolves when the batch is committed, used with `settled()`
   * TODO replace with Promise.withResolvers once supported widely enough
   * @type {{ promise: Promise<void>, resolve: (value?: any) => void, reject: (reason: unknown) => void } | null}
   */
  #i = null;
  /**
   * Effects to (re-)validate when this batch is processed next, and their status (DIRTY or MAYBE_DIRTY):
   * those that were scheduled while it wasn't being processed (see {@link schedule}), and those whose run
   * was deferred because it has pending work (see `#defer_effects`)
   * @type {Map<Effect, number>}
   */
  #s = /* @__PURE__ */ new Map();
  /**
   * Effects that were scheduled in this batch but not yet 'resolved' into the
   * root effects that need to be flushed. Resolving — the upwards traversal that
   * stamps ancestor branches/roots with the pass's `traversal_version` (see `#resolve`) —
   * is deferred until the batch is processed.
   * May contain duplicates — deduplication happens during resolving
   * @type {Effect[]}
   */
  #n = [];
  /**
   * Branches that still exist, but will be destroyed when this batch
   * is committed — we skip over these during `#process`
   * @type {Set<Effect>}
   */
  #l = /* @__PURE__ */ new Set();
  /**
   * Branches that this batch selected (see `unskip_effect`). A branch that is offscreen until
   * it is committed (see `EFFECT_OFFSCREEN`) only exists in the views of the batches that selected it
   * @type {Set<Effect>}
   */
  #u = /* @__PURE__ */ new Set();
  is_fork = !1;
  /**
   * The batch that this one was merged into, if any (see `#merge`). Its async work that is still in flight
   * continues as part of that one
   * @type {Batch | null}
   */
  merged = null;
  /**
   * Batches whose runs this batch aborted. Merge into them before waiting for pending work.
   * Requests belong to this batch because a synchronous derived can abort outside traversal,
   * before an unrelated batch is processed (e.g. a fork being committed).
   * @type {Set<Batch>}
   */
  merge_requests = /* @__PURE__ */ new Set();
  #T = !1;
  #d = !1;
  constructor() {
    na === null ? zn = na = this : (na.next = this, this.prev = na), na = this;
  }
  #v() {
    return !1;
  }
  /**
   * Whether `effect` is a branch that this batch skips, or that only exists offscreen for other batches
   * @param {Effect} effect
   */
  #f(t) {
    return this.#l.has(t) || (t.f & 33554432) !== 0 && !this.#u.has(t);
  }
  /**
   * Whether `effect` is inside a branch that this batch skips, i.e. doesn't exist in its view of the world
   * @param {Effect} effect
   */
  is_skipped(t) {
    for (var n = (
      /** @type {Effect | null} */
      t
    ); n !== null; n = n.parent)
      if (this.#f(n)) return !0;
    return !1;
  }
  /**
   * Whether async work in `effect` holds up this batch — or, with `root`, the boundary whose content `root` is.
   * It doesn't if the effect is inside a branch that this batch skips (the branch is going to be destroyed),
   * or inside a boundary that is pending (which shows its pending snippet in the meantime).
   * Unlike a skipped branch, the content of a pending boundary does exist in the view of the batch: its
   * effects are still re-validated (see `#revalidate`), they just don't keep the batch from committing
   * @param {Effect} effect
   * @param {Effect | null} [root]
   */
  is_blocked_by(t, n = null) {
    return !1;
  }
  /**
   * Whether `root` (a boundary's `#main_effect`) exists and has no blocking pending async work in this batch's view
   * @param {Effect} root
   */
  is_boundary_ready(t) {
    return !0;
  }
  /**
   * @param {Effect} effect
   */
  skip_effect(t) {
    this.#l.add(t), this.#u.delete(t);
  }
  /**
   * @param {Effect} effect
   */
  unskip_effect(t) {
    (this.#l.delete(t) || !this.#u.has(t) && ((t.f & 33554432) !== 0 || this.folded.some((n) => n.#l.has(t)))) && this.revalidate_branch(t), this.#u.add(t);
  }
  /**
   * Sync mode only (remove once non-async mode is removed)
   */
  get has_skipped_branches() {
    return this.#l.size > 0;
  }
  /**
   * Like `unskip_effect`, for a branch that was just created offscreen while this batch is processed.
   * Its effects ran in this batch's view of the world when they were created, so there's nothing to re-validate
   * TODO can we skip revalidation in `unskip_effect` in more cases, by detecting whether things changed
   * inside a branch while it was skipped?
   * @param {Effect} effect
   */
  unskip_new_effect(t) {
    this.#u.add(t);
  }
  /**
   * @param {Effect} effect
   */
  revalidate_branch(t) {
    for (var n = t.first; n !== null; n = n.next) {
      var a = n.f;
      (a & 24576) === 0 && !this.#f(n) && ((a & 131168) === 0 && n.fn !== null && this.schedule(n, 4096), this.revalidate_branch(n));
    }
  }
  /**
   * Convert the effects that were scheduled in this batch into the root effects
   * that need to be traversed, stamping the path to each effect with `version`
   * (in `wv` on ancestor branches/roots) so that the traversal can find them.
   * Because stamps are scoped to a single traversal pass, skipped, detached,
   * inert, or erroring branches can never leak markers to later passes.
   * @param {number} version
   * @returns {Effect[]}
   */
  #_(t) {
    var n = [];
    for (const l of this.#n)
      if (!((l.f & 24576) !== 0 || (l.f & 6144) === 0)) {
        for (var a = l, i = !1; a.parent !== null; ) {
          a = a.parent;
          var s = a.f;
          if ((s & 96) !== 0) {
            if (a.wv === t) {
              i = !0;
              break;
            }
            a.wv = t;
          }
        }
        i || n.push(a);
      }
    return this.#n = [], n;
  }
  #c() {
    for (var t = this; t !== null; )
      t = t.#x();
  }
  /**
   * Processes this batch and returns the batch that needs to be processed next, if any
   * @returns {Batch | null}
   */
  #x() {
    if (pt = ei = this, this.#a.length > 0) {
      for (const F of this.#a) {
        var t = this.#t.get(F) ?? 0;
        t <= 1 ? this.#t.delete(F) : this.#t.set(F, t - 1);
      }
      this.#a.length = 0;
    }
    if (Pt?.derived_cache.clear(), this.started = !0, Pi = this.id, this.#s.size > 0) {
      for (const [F, V] of this.#s) this.#b(F, V);
      this.#s.clear();
    }
    this.activate();
    for (var n = Ia = [], a = [], i = $a = [], s = js + 1; this.#n.length > 0; ) {
      Us++ > 1e3 && (this.#p(), xu());
      var l = ++js, u = this.#_(l);
      os.push(u), pi.push(l);
      try {
        for (let F = 0; F < u.length; F++) {
          var f = u[F];
          (f.f & 16384) === 0 && this.#g(f, n, a, l);
        }
      } catch (F) {
        const V = this.#v();
        if (V)
          this.#o(a), this.#o(n), this.#o(this.#n), this.#o(i);
        else {
          for (const L of this.#n)
            Tr(L, 1024);
          for (const L of i)
            Tr(L, 1024);
        }
        this.#n = [];
        for (const L of u)
          us(L, 0);
        throw V || this.discard(), F;
      } finally {
        os.pop(), pi.pop();
      }
      if (this.#n.length > 0) {
        for (const F of a) this.#n.push(F);
        for (const F of n) this.#n.push(F);
        a.length = 0, n.length = 0;
      }
    }
    if (pt = null, i.length > 0) {
      var d = nn.ensure();
      for (const F of i)
        (F.f & 1024) === 0 && d.schedule(F, 4096);
    }
    if (Ia = null, $a = null, this.merge_requests.size > 0) {
      const F = Array.from(this.merge_requests, du).filter((V) => V !== this && V.linked && !V.is_fork).sort((V, L) => V.id - L.id);
      if (this.merge_requests.clear(), F.length > 0) {
        this.#o(a), this.#o(n);
        for (var p = this, E = F.length; E--; ) {
          var T = F[E];
          T !== p && (T.#w(p), p = T);
        }
        return p;
      }
    }
    if (this.#v()) {
      this.#o(a), this.#o(n);
      for (const F of this.#l)
        us(F, s);
      return i.length > 0 ? (
        /** @type {Batch} */
        /** @type {unknown} */
        pt
      ) : null;
    }
    const A = this.#E();
    if (A)
      return this.#o(a), this.#o(n), A.#w(this), A;
    this.#k(!0), this.#y(this.#e);
    var B = ti, U = ia;
    try {
      ti = !0;
      var D = Gs(a);
      Gs(n, D);
    } finally {
      ti = B, ia = U;
    }
    this.#i?.resolve();
    var ue = (
      /** @type {Batch | null} */
      /** @type {unknown} */
      pt
    );
    if (this.#t.size === 0 && (this.#n.length === 0 || ue !== null) && this.#p(), ue !== null && Pt !== null)
      for (const [F, V] of Pt.reverted_values)
        ue.previous.get(F)?.wv !== V.wv && Pt.reverted_values.delete(F);
    return ue;
  }
  /**
   * Schedule the reactions that (transitively) depend on `sources` for re-validation in this batch.
   * They are marked MAYBE_DIRTY, which means that they are only re-run if the exact versions
   * of their dependencies differ from the ones they last saw (in this batch's view of the world)
   * @param {Iterable<Source>} sources
   */
  #h(t) {
  }
  /**
   * Traverse the effect tree, executing effects or stashing
   * them for later execution as appropriate
   * @param {Effect} root
   * @param {Effect[]} effects
   * @param {Effect[]} render_effects
   * @param {number} version
   */
  #g(t, n, a, i) {
    t.wv = i - 1;
    for (var s = t.first; s !== null; ) {
      var l = s.f, u = (l & 96) !== 0, f = u && s.wv < i, d = f || (l & 139264) !== 0 || this.#f(s);
      if (!d && s.fn !== null) {
        u ? (l & 64) !== 0 && (s.wv = i - 1) : (l & 4) !== 0 ? n.push(s) : Os(s) && Pa(s);
        var p = s.first;
        if (p !== null) {
          s = p;
          continue;
        }
      }
      for (; s !== null; ) {
        var E = s.next;
        if (E !== null) {
          s = E;
          break;
        }
        s = s.parent;
      }
    }
  }
  #E() {
    for (var t = this.prev; t !== null; t = t.prev)
      if (!t.is_fork && this.#R(t)) return t;
    return null;
  }
  /** @param {Batch} batch */
  #R(t) {
    for (const n of this.current.keys())
      if (t.current.has(n)) return !0;
    return !1;
  }
  /**
   * Take over the writes of a later batch that depends on this one, because it finished first
   * or aborted one of this batch's runs.
   * Values it produced (async results, deriveds) remain valid; block effects select their
   * branches again for this batch, if needed (their selections are keyed by batch)
   * @param {Batch} batch
   */
  #w(t) {
    for (const a of t.merge_requests) this.merge_requests.add(a);
    t.merge_requests.clear();
    for (const [a, i] of t.current) {
      if (!this.previous.has(a)) {
        const s = t.previous.get(a);
        s && this.previous.set(a, s);
      }
      this.current.set(a, i);
    }
    for (const [a, i] of t.async_deriveds) {
      const s = this.async_deriveds.get(a);
      s && s !== i && i.promise.then(s.resolve, s.reject), this.async_deriveds.set(a, i);
    }
    for (const [a, i] of t.records ?? [])
      (a.f & 16) === 0 && (this.records?.get(a), (this.records ??= /* @__PURE__ */ new Map()).set(a, i), t.records?.delete(a));
    if (t.async_deriveds.clear(), t.#t.size > 0) {
      for (const [a, i] of t.#t)
        this.#t.set(a, (this.#t.get(a) ?? 0) + i);
      t.#t.clear();
    }
    if (t.#a.length > 0) {
      for (const a of t.#a)
        this.#a.push(a);
      t.#a.length = 0;
    }
    if (t.#s.size > 0) {
      for (const [a, i] of t.#s)
        this.#m(a, i);
      t.#s.clear();
    }
    const n = () => t.discard();
    this.oncommit(n), this.ondiscard(n), t.merged = this, t.#p();
  }
  /**
   * Note that `effect` needs to be (re-)validated, without downgrading a DIRTY effect to MAYBE_DIRTY
   * @param {Effect} effect
   * @param {number} status DIRTY or MAYBE_DIRTY
   */
  #m(t, n) {
    (n === 2048 || this.#s.get(t) !== 2048) && this.#s.set(t, n);
  }
  /**
   * @param {Effect[]} effects
   */
  #o(t) {
    for (var n = 0; n < t.length; n += 1) {
      var a = t[n], i = a.f & 6144;
      i !== 0 && (this.#m(a, a.dv === null ? 4096 : i), Tr(a, 1024));
    }
  }
  /**
   * Associate a change to a given source with the current
   * batch, noting its previous and current values (and versions).
   * The source itself is only updated if this is its latest value, i.e. unless this
   * is a fork (whose writes only exist in its own view of the world) or a later batch
   * already wrote to it (e.g. because an async expression resolved in an earlier batch).
   * @param {Value} source
   * @param {any} value
   * @param {boolean} same whether the value equals the real one (it can, if this batch sees another one, see
   * `internal_set`) — in which case the source isn't updated, and the value gets the same version
   * @param {boolean} [error] whether the value is an error (thrown when read, see `runtime.js#get`)
   * @param {Effect[] | null} [updated_during_traversal]
   */
  capture(t, n, a, i = !1, s = null) {
    var l = this.previous.get(t), u = wu(this, t);
    l === void 0 && (l = u?.previous.get(t), l === void 0 && (t.v !== br || (t.f & 4194306) === 0) && (l = {
      v: t.v,
      wv: t.wv,
      e: (t.f & 8388608) !== 0,
      assigned: (t.f & 67108864) !== 0
    }), l !== void 0 && this.previous.set(t, l)), Tn ? zl(t) : l !== void 0 && (Pt?.reverted_values.set(t, l), Pt?.derived_cache.clear());
    var f = {
      v: n,
      wv: a ? t.wv : Ns(),
      e: i,
      // a write to a derived is an assignment
      assigned: (t.f & 2) !== 0,
      async: (t.f & 4194304) !== 0
    };
    this.current.set(t, f), ti && (ia ??= /* @__PURE__ */ new Set()).add(t), _t?.set(t, f), a && Ds(), Zn?.delete(
      /** @type {Derived} */
      t
    ), !this.is_fork && u !== null && u.previous.set(t, f), !this.is_fork && !a && u === null && yu(t, f), a || (Kn = null, Bi = 0, this.mark(t, 2048, s), Kn = null);
  }
  deactivate() {
    pt = ei = _t = Zn = dr = null;
  }
  flush() {
    var t = vi(this.previous);
    try {
      if (this.#c(), Li.size > 0)
        for (const n of Li)
          Li.delete(n), n.linked && !n.#d && n.#c();
    } finally {
      Us = 0, ls = null, Ia = null, $a = null, Pt = t.parent, this.deactivate();
    }
  }
  discard() {
    this.#y(this.#r);
    for (const t of this.async_deriveds.values())
      t.reject(Vs);
    this.#p(), this.#i?.resolve();
  }
  #C() {
  }
  /**
   * Make this batch's writes the real world, part of every other batch's view (see `#commit`).
   * If it has pending work it stays linked, coming first from now on (see `#move_to_front`)
   */
  commit_writes() {
  }
  /**
   * @param {Effect} effect
   */
  increment(t) {
  }
  /**
   * @param {Effect} effect
   */
  decrement(t) {
  }
  /** @param {(batch: Batch) => void} fn */
  oncommit(t) {
    (this.#e ??= /* @__PURE__ */ new Map()).set(
      t,
      $n?.size ? $n : null
    );
  }
  /** @param {(batch: Batch) => void} fn */
  ondiscard(t) {
    (this.#r ??= /* @__PURE__ */ new Map()).set(
      t,
      $n?.size ? $n : null
    );
  }
  /**
   * Runs the commit/discard callbacks.
   * A callback that was added while block effects re-ran eagerly detaches the branches that such a run
   * deselected (see `flush_queued_effects`). The teardowns it causes see the writes that applied in the
   * run's view, like they would have during the run: of the values that the current teardown context
   * reverts, the writes of the effects that ran before the one whose writes caused the run are restored.
   * Callbacks run untracked, because a batch can commit while an effect runs (e.g. one that calls `flushSync`)
   * @param {Map<(batch: Batch) => void, Map<Value, BatchValue> | null> | null} callbacks
   */
  #y(t) {
    t === null || t.size === 0 || (Za(() => {
      for (const [a, i] of t) {
        if (i === null) {
          a(this);
          continue;
        }
        var n = vi();
        for (const [s, l] of i)
          n.reverted_values.has(s) && n.reverted_values.set(s, l);
        try {
          a(this);
        } finally {
          Pt = n.parent;
        }
      }
    }), t.clear());
  }
  settled() {
    return (this.#i ??= Ho()).promise;
  }
  static ensure() {
    if (pt === null) {
      const t = pt = new nn();
      ei === null && !Oa && oa(() => {
        t.started || t.flush();
      });
    }
    return pt;
  }
  /**
   * Make this the current batch, and its view of the world the active one
   */
  activate() {
    pt = this, dr = this, Pi !== this.id && (Pi = null);
    {
      _t = Zn = null;
      return;
    }
  }
  /**
   * The record of `reaction` in this batch's view of the world, i.e. that of this batch
   * or of the (earlier) batches whose changes it includes, if any
   * @param {Reaction} reaction
   * @returns {BatchRecord | undefined}
   */
  get_record(t) {
    for (var n = this.records?.get(t), a = this.folded.length; n === void 0 && a--; )
      n = this.folded[a].records?.get(t);
    return n;
  }
  /**
   * @param {Value} signal
   * @param {number} status should be DIRTY or MAYBE_DIRTY
   * @param {Effect[] | null} [updated_during_traversal]
   * @returns {void}
   */
  mark(t, n, a = null) {
    var i = t.reactions;
    if (i !== null) {
      var s = i.length;
      if (Bi += s, Bi > 1e5 && Kn === null && (Kn = /* @__PURE__ */ new Set()), Kn !== null) {
        if (Kn.has(t)) return;
        Kn.add(t);
      }
      for (var l = 0; l < s; l++) {
        var u = i[l], f = u.f, d = (f & 2048) === 0;
        if ((f & 2) !== 0) {
          d && Tr(u, n);
          var p = (
            /** @type {Derived} */
            u
          );
          Zn?.delete(p), this.mark(p, 4096, a);
        } else if (d) {
          var E = (
            /** @type {Effect} */
            u
          );
          (f & 16) !== 0 && bn !== null && (Tr(E, n), bn.add(E)), a !== null ? (Tr(E, n), a.push(E)) : this.schedule(E, n);
        }
      }
    }
  }
  /**
   * Schedule `effect` to be (re-)validated when this batch is processed.
   * @param {Effect} effect
   * @param {number} status DIRTY or MAYBE_DIRTY
   */
  schedule(t, n) {
    if (ls = t, ei === this || !this.started && !this.is_fork && t === Ye) {
      this.#b(t, n);
      return;
    }
    if (!this.started && !this.is_fork && this.prev === null && this.next === null && dr === null) {
      this.#b(t, n);
      return;
    }
    (t.f & 2097152) === 0 && (n = 4096), this.#m(t, n);
  }
  /**
   * @param {Effect} effect
   * @param {number} status
   */
  #b(t, n) {
    (t.f & 2048) === 0 && Tr(t, n), this.#n.push(t);
  }
  /** @param {boolean} commit whether the effects' runs become global state */
  #k(t = !1) {
    var n = this.records;
    if (n !== null) {
      this.records = null;
      for (const [i, s] of n)
        if ((i.f & 16386) === 0) {
          var a = (i.f & 4194304) !== 0 && Ws(s) && !Ws(i);
          if (t && !a && (eo(i, s), (i.f & 4194304) !== 0))
            for (let l = zn; l !== null; l = l.next)
              l !== this && !l.records?.has(i) && l.async_deriveds.get(
                /** @type {Effect} */
                i
              )?.reject(Vs);
          Bu(i);
        }
    }
  }
  /**
   * A batch that committed while work inside a pending boundary was in flight stays linked, so that the results
   * arrive in it. Its writes are the real world now, part of every other batch's view, so it comes first from now
   * on: This ensures logic about who sees what values in intersects/merge/etc work correctly.
   */
  #A() {
  }
  #p() {
    if (this.linked) {
      var t = this.prev, n = this.next;
      t === null ? zn = n : t.next = n, n === null ? na = t : n.prev = t, this.linked = !1, this.#k();
    }
  }
}
let mu = null;
function Et(e) {
  return bu(e);
}
function bu(e) {
  var t = Oa, n = dr !== pt ? dr : null;
  Oa = !0;
  try {
    for (var a; ; ) {
      if (su(), pt === null)
        return (
          /** @type {T} */
          a
        );
      pt.flush();
    }
  } finally {
    Oa = t, dr = n;
  }
}
function xu() {
  try {
    Qo();
  } catch (e) {
    wi(e, ls);
  }
}
var ti = !1, ia = null;
let bn = null, $n = null;
function Eu(e) {
  if ((e.f & 32772) !== 4) return !1;
  for (var t = e.b; t !== null; t = t.parent)
    if (t.is_pending)
      return t.defer_effect(e), !0;
  return !1;
}
function Gs(e, t = null) {
  var n = e.length;
  if (n === 0) return t;
  for (var a = 0; a < n; ) {
    var i = e[a++];
    if ((i.f & 24576) === 0 && // don't run if already marked for destruction in the next batch
    // (this can happen if an effect writes a value which e.g. makes an if block falsy)
    !pt?.is_skipped(i) && !Eu(i) && Os(i)) {
      bn = /* @__PURE__ */ new Set();
      var s = La;
      if (Pa(i), i.edges === null && i.first === null && i.nodes === null && i.teardown === null && i.ac === null && As(i), bn?.size > 0) {
        var l = Pt;
        t !== null && vi(t);
        var u = $n;
        $n = new Map(t);
        try {
          for (const d of bn) {
            if ((d.f & 24576) !== 0 || pt?.is_skipped(d)) continue;
            const p = [d];
            let E = d.parent;
            for (; E !== null; )
              bn.has(E) && (bn.delete(E), p.push(E)), E = E.parent;
            for (let T = p.length - 1; T >= 0; T--) {
              const A = p[T];
              (A.f & 24576) !== 0 || pt?.is_skipped(A) || Pa(A);
            }
          }
        } finally {
          $n = u, bn?.clear(), Pt = l;
        }
      }
      if (La !== s && pt !== null && ia !== null)
        for (const d of ia) {
          var f = pt.current.get(d);
          f !== void 0 && f.wv > s && (t ??= /* @__PURE__ */ new Map()).set(d, f);
        }
    }
    ia?.clear();
  }
  return bn = null, t;
}
function wu(e, t) {
  for (var n = e.next; n !== null && (n.is_fork || !n.current.has(t)); )
    n = n.next;
  return n;
}
function yu(e, t) {
  Ds(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | 8388608 : e.f & -8388609, (e.f & 2) !== 0 && (e.f |= 67108864, Ka(
    /** @type {Derived} */
    e
  ));
}
function us(e, t) {
  if (!(t !== 0 && (e.f & 32) !== 0 && e.wv < t)) {
    Tr(e, 1024);
    for (var n = e.first; n !== null; )
      us(n, t), n = n.next;
  }
}
function ku(e) {
  Xe === null && (Ye === null && Xo(), Jo()), Tn && Zo();
}
function Tu(e, t) {
  var n = t.last;
  n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
}
function kn(e, t) {
  var n = Xe;
  n !== null && (n.f & 8192) !== 0 && (e |= 8192);
  var a = {
    ctx: xr,
    deps: null,
    dv: null,
    edges: null,
    nodes: null,
    f: e | 2048 | 512,
    first: null,
    fn: t,
    last: null,
    next: null,
    parent: n,
    b: n && n.b,
    prev: null,
    teardown: null,
    wv: 0,
    ac: null,
    r: Il
  }, i = a;
  if ((e & 4) !== 0)
    Ia !== null ? Ia.push(a) : nn.ensure().schedule(a, 2048);
  else if (t !== null) {
    try {
      Pa(a);
    } catch (l) {
      throw Hr(a), l;
    }
    i.edges === null && i.teardown === null && i.nodes === null && i.first === i.last && // either `null`, or a singular child
    (i.f & 524288) === 0 && (i = i.first, (e & 16) !== 0 && (e & 65536) !== 0 && i !== null && (i.f |= 65536));
  }
  if (i !== null && (i.parent = n, n !== null && Tu(i, n), Ye !== null && (Ye.f & 2) !== 0 && (e & 64) === 0)) {
    var s = (
      /** @type {Derived} */
      Ye
    );
    (s.effects ??= []).push(i);
  }
  return a;
}
function Ru() {
  return Ye !== null && !tn;
}
function ks(e) {
  const t = kn(8, null);
  return Tr(t, 1024), t.teardown = e, t;
}
function en(e) {
  ku();
  var t = (
    /** @type {Effect} */
    Xe.f
  ), n = !Ye && (t & 32) !== 0 && xr !== null && !xr.i;
  if (n) {
    var a = (
      /** @type {ComponentContext} */
      xr
    );
    (a.e ??= []).push(e);
  } else
    return Ll(e);
}
function Ll(e) {
  return kn(4, e);
}
function Cu(e) {
  nn.ensure();
  const t = kn(524352, e);
  return () => {
    Hr(t);
  };
}
function Au(e) {
  nn.ensure();
  const t = kn(524352, e);
  return (n = {}) => new Promise((a) => {
    n.outro ? ua(t, () => {
      Hr(t), a(void 0);
    }) : (Hr(t), a(void 0));
  });
}
function Ts(e) {
  return kn(4, e);
}
function Wa(e, t = 0) {
  return kn(8 | t, e);
}
function k(e, t = [], n = [], a = []) {
  uu(a, t, n, (i) => {
    kn(8, () => {
      e(...i.map(r));
    });
  });
}
function Rs(e, t = 0) {
  var n = kn(16 | t, e);
  return n;
}
function Ln(e) {
  return kn(524320, e);
}
function Bl(e) {
  var t = e.teardown;
  if (t !== null) {
    e.teardown = null;
    const n = Tn, a = Ti, i = Pt, s = Ye;
    qs(!0), cn(null);
    try {
      t.call(null);
    } catch (l) {
      wi(l, e.parent);
    } finally {
      qs(n, a), ss(i), cn(s);
    }
  }
}
function Cs(e, t = !1) {
  var n = e.first;
  for (e.first = e.last = null; n !== null; ) {
    var a = n.next;
    (n.f & 64) !== 0 ? Pl(n) : Hr(n, t), n = a;
  }
}
function Su(e) {
  for (var t = e.first; t !== null; ) {
    var n = t.next;
    (t.f & 64) !== 0 ? (As(t), Pl(t)) : (t.f & 32) === 0 && Hr(t), t = n;
  }
}
function Pl(e) {
  e.parent = e.prev = e.next = null, gu(e);
}
function Hr(e, t = !0) {
  var n = !1;
  (t || (e.f & 262144) !== 0) && e.nodes !== null && e.nodes.end !== null && (Du(
    e.nodes.start,
    /** @type {TemplateNode} */
    e.nodes.end
  ), n = !0), e.f |= 33554432, Cs(e, t && !n), Is(e);
  var a = e.nodes && e.nodes.t;
  if (a !== null)
    for (const s of a)
      s.stop();
  Bl(e), e.f ^= 33554432, e.f |= 16384;
  var i = e.parent;
  i !== null && i.first !== null && As(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function Du(e, t) {
  for (; e !== null; ) {
    var n = e === t ? null : /* @__PURE__ */ pn(e);
    Ls(
      /** @type {ChildNode} */
      e
    ), e = n;
  }
}
function As(e) {
  var t = e.parent, n = e.prev, a = e.next;
  n !== null && (n.next = a), a !== null && (a.prev = n), t !== null && (t.first === e && (t.first = a), t.last === e && (t.last = n));
}
function ua(e, t, n = !0) {
  var a = [];
  e.f |= 256, Vl(e, a, !0);
  var i = () => {
    n && Hr(e), t && t();
  }, s = a.length;
  if (s > 0) {
    var l = Pt, u = () => {
      if (!--s) {
        var d = Pt;
        try {
          l && (l.derived_cache.clear(), ss(l)), i();
        } finally {
          l && ss(d);
        }
      }
    };
    for (var f of a)
      f.out(u);
  } else
    i();
}
function Vl(e, t, n) {
  if ((e.f & 8192) === 0) {
    e.f ^= 8192;
    var a = e.nodes && e.nodes.t;
    if (a !== null)
      for (const u of a)
        (u.is_global || n) && t.push(u);
    for (var i = e.first; i !== null; ) {
      var s = i.next;
      if ((i.f & 64) === 0) {
        var l = (i.f & 65536) !== 0 || // If this is a branch effect without a block effect parent,
        // it means the parent block effect was pruned. In that case,
        // transparency information was transferred to the branch effect.
        (i.f & 32) !== 0 && (e.f & 16) !== 0;
        Vl(i, t, l ? n : !1);
      }
      i = s;
    }
  }
}
function _i(e) {
  e.f &= -257, Yl(e, !0);
}
function Yl(e, t) {
  if ((e.f & 256) === 0 && (e.f & 8192) !== 0) {
    e.f ^= 8192;
    var n = Es;
    ((e.f & 1024) === 0 || n) && nn.ensure().schedule(e, 4096);
    for (var a = e.first; a !== null; ) {
      var i = a.next, s = (a.f & 65536) !== 0 || (a.f & 32) !== 0;
      Yl(a, s ? t : !1), a = i;
    }
    var l = e.nodes && e.nodes.t;
    if (l !== null)
      for (const u of l)
        (u.is_global || t) && u.in();
  }
}
function Ul(e, t) {
  if (e.nodes)
    for (var n = e.nodes.start, a = e.nodes.end; n !== null; ) {
      var i = n === a ? null : /* @__PURE__ */ pn(n);
      vn(t, n), n = i;
    }
}
let Hs = !1;
function jl() {
  Hs || (Hs = !0, _o(
    document,
    "reset",
    (e) => {
      Promise.resolve().then(() => {
        if (!e.defaultPrevented)
          for (
            const t of
            /**@type {HTMLFormElement} */
            e.target.elements
          )
            t[Na]?.();
      });
    },
    // In the capture phase to guarantee we get noticed of it (no possibility of stopPropagation)
    { capture: !0 }
  ));
}
function Gl(e) {
  var t = Ye, n = Xe;
  cn(null), Pn(null);
  try {
    return e();
  } finally {
    cn(t), Pn(n);
  }
}
function Ss(e, t, n, a = n) {
  e.addEventListener(t, () => Gl(n));
  const i = (
    /** @type {any} */
    e[Na]
  );
  i ? e[Na] = () => {
    i(), a(!0);
  } : e[Na] = () => a(!0), jl();
}
let Tn = !1, Ti = 0;
function qs(e, t = La) {
  Tn = e, Ti = t;
}
let Hl = { v: void 0, wv: 0, e: !1, assigned: !1 }, Ye = null, tn = !1;
function cn(e) {
  Ye = e;
}
let Xe = null;
function Pn(e) {
  Xe = e;
}
let dn = null;
function ql(e) {
  Ye !== null && ((Ye.f & 2097152) !== 0 || (Ye.f & 2) !== 0) && (dn ??= /* @__PURE__ */ new Set()).add(e);
}
let Vt = null, Fr = 0, sa = null, Ur = null;
function Nu(e) {
  Ur = e;
}
let La = 1, Jn = 0, Xn = Jn;
function Ks(e) {
  Xn = e;
}
let fn = 0, Gr = null, Ba = 0;
function Ds() {
  fn !== 0 && (Gr?.clear(), Ba++);
}
function Fu() {
  fn = 0, Gr = null;
}
function Ou(e) {
  if (Gr !== null) {
    var t = Gr.get(e);
    if (t && t.entry.wv === t.wv) return t.entry;
  }
}
function Iu(e, t, n) {
  Gr !== null && n === Ba && Gr.set(e, { entry: t, wv: t.wv });
}
function Ns(e = !1) {
  return e || Ds(), ++La;
}
function Kl(e) {
  return _t === null ? (za(e), e.wv) : (e.f & 2) !== 0 ? di(
    /** @type {Derived} */
    e
  ).wv : (_t.get(e) ?? e).wv;
}
function hi(e, t) {
  if (e !== null) {
    fn !== 0 && _t !== null && (fn += t.length, fn > 1e5 && (Gr ??= /* @__PURE__ */ new Map()));
    for (var n = 0; n < t.length; n++)
      if (Kl(e[n]) !== t[n]) return !1;
  }
  return !0;
}
function Fs(e, t, n = null) {
  if (e !== null)
    for (var a = 0; a < e.length; a++) {
      var i = e[a];
      if ((i.f & 2) === 0) {
        if (Kl(i) > t) return !0;
        continue;
      }
      var s = (
        /** @type {Derived} */
        i
      );
      if (_t === null ? za(
        /** @type {Derived} */
        i
      ) : s = di(
        /** @type {Derived} */
        i
      ), s.wv > t) {
        var l = s === i ? (i.f & 67108864) !== 0 : !("dv" in s);
        if (l) return !0;
        if (n === null)
          n = /* @__PURE__ */ new Set();
        else if (n.has(s))
          continue;
        if (Fs(
          /** @type {DerivedRecord} */
          s.deps,
          t,
          n
        ))
          return !0;
        n.add(s);
      }
    }
  return !1;
}
function Wl(e) {
  return (e.f & 4194320) !== 0 && dr?.get_record(e) || e;
}
function Os(e) {
  var t = e.f;
  if ((t & 6144) === 0)
    return !1;
  if ((t & 67108864) !== 0) {
    if (Fs(e.deps, e.wv)) return !0;
  } else {
    if ((t & 2048) !== 0)
      return !0;
    var n = Wl(e), a = n.deps, i = n.dv;
    if (i === null) return !0;
    if (_t === null) {
      var s = fn !== 0, l = Ba;
      if (s && (fn += i.length, fn > 1e5 && (Gr ??= /* @__PURE__ */ new Map(), (t & 512) === 0 && Gr.get(
        /** @type {Derived} */
        e
      ) === null)))
        return !1;
      for (var u = 0, f = i.length; u < f; u++) {
        var d = (
          /** @type {Value[]} */
          a[u]
        );
        if (za(d), d.wv !== i[u]) return !0;
      }
      s && (t & 514) === 2 && l === Ba && Gr?.set(
        /** @type {Derived} */
        e,
        null
      );
    } else if (!hi(a, i))
      return !0;
  }
  return (t & 512) !== 0 && Tr(e, 1024), !1;
}
function Zl(e, t, n) {
  var a = e.reactions;
  if (a !== null && !(dn !== null && dn.has(e)))
    for (var i = n === void 0 ? 2048 : 4096, s = 0; s < a.length; s++) {
      var l = a[s];
      if ((l.f & 2) !== 0) {
        var u = (
          /** @type {Derived} */
          l
        );
        if (n ??= /* @__PURE__ */ new Set(), n.has(u)) continue;
        n.add(u), Zl(u, t, n);
      } else t === l && nn.ensure().schedule(t, i);
    }
}
let aa = null;
function Ws({ deps: e, dv: t }) {
  return t === null || t.some((n, a) => (
    /** @type {Value[]} */
    e[a].wv !== n
  ));
}
function $u(e) {
  return (e & 4194304) === 0 && (e & 32784) !== 32784 ? !1 : dr !== null && dr === pt;
}
function Jl(e) {
  var t = Vt, n = Fr, a = sa, i = Ur, s = Ye, l = dn, u = xr, f = tn, d = Xn, p = e.f;
  Vt = /** @type {null | Value[]} */
  null, Fr = 0, sa = null, Ur = null, Ye = (p & 96) === 0 ? e : null, dn = null, ui(e.ctx), tn = !1, Xn = ++Jn;
  var E = aa;
  aa = null;
  try {
    e.f |= 2097152;
    var T = (
      /** @type {Function} */
      e.fn
    ), A = T();
    if (e.f |= 32768, Zs(e, p, A, !1), Sl() && Ur !== null && !tn && // bail out if the effect didn't read anything
    (Vt !== null || Fr > 0) && (e.f & 6146) === 0)
      for (var B = 0; B < /** @type {Source[]} */
      Ur.length; B++)
        Zl(
          Ur[B],
          /** @type {Effect} */
          e
        );
    if (s !== null && s !== e) {
      if (Jn++, s.deps !== null)
        for (let D = 0; D < n; D += 1)
          s.deps[D].rv = Jn;
      if (t !== null)
        for (const D of t)
          D.rv = Jn;
      Ur !== null && (i === null ? i = Ur : i.push(.../** @type {Source[]} */
      Ur));
    }
    return A;
  } catch (D) {
    var U = D;
    try {
      U = qo(D);
    } finally {
      Zs(e, p, U, U === D);
    }
    return U;
  } finally {
    aa?.signal, e.f ^= 2097152, Vt = t, Fr = n, sa = a, Ur = i, Ye = s, dn = l, ui(u), tn = f, Xn = d, aa = E;
  }
}
function Zs(e, t, n, a) {
  var i = e.deps, s = Fr + (Vt === null ? 0 : Vt.length), l = e.dv;
  if ((e.f & 16384) === 0) {
    if ((t & 2) !== 0 && Tn) {
      for (var u = 0, f = 0; f < s; f++) {
        var d = f < Fr ? (
          /** @type {Value[]} */
          i[f]
        ) : (
          /** @type {Value[]} */
          Vt[f - Fr]
        );
        u = Math.max(u, io(d));
      }
      Hl = {
        v: n,
        wv: u,
        e: a,
        assigned: (t & 67108864) !== 0
      };
      return;
    }
    if ((t & 2) !== 0 && _t === null && zn !== null && zn.next !== null && Ql(
      /** @type {Derived} */
      e,
      t
    ), Vt === null && _t === null && l !== null && s === i?.length && e.edges === i && (t & 4194320) === 0) {
      for (var p = 0; p < s; p++) l[p] = i[p].wv;
      l.length !== s && (l.length = s), (t & 2) !== 0 && Xl(
        /** @type {Derived} */
        e,
        n,
        a
      );
      return;
    }
    Mu(e, t, s, n, a);
  }
}
function Xl(e, t, n) {
  var a = e.f & -67108865;
  (n || (a & 8388608) !== 0 || !e.equals(t)) && (e.v = t, e.wv = Ns(!0), a = n ? a | 8388608 : a & -8388609), e.f = a, Ka(e);
}
function Mu(e, t, n, a, i) {
  var s = $u(t);
  if (_t !== null && (t & 2) !== 0) {
    var l = _t.get(
      /** @type {Derived} */
      e
    );
    l !== void 0 && l.wv !== /** @type {Derived} */
    e.wv && (s = !0);
  }
  var u = e.deps, f = u;
  (Vt !== null || Fr !== u?.length) && (f = Fr === 0 ? Vt : (
    /** @type {Value[]} */
    u.slice(0, Fr).concat(Vt ?? [])
  ));
  for (var d = !s && _t === null && e.dv !== null ? e.dv : [], p = 0; p < n; p++) {
    var E = (
      /** @type {Value[]} */
      f[p]
    );
    d[p] = zu(E), _t !== null && (t & 2) !== 0 && (d[p] !== E.wv || (E.f & 1026) === 2) && (s = !0);
  }
  d.length !== n && (d.length = n), !s && _t !== null && (t & 2) !== 0 && Ql(
    /** @type {Derived} */
    e,
    t
  );
  var T = s || to(e), A = Ru() && (e.f & 512) !== 0, B = e.edges;
  if (s && B !== null) {
    if (Vt !== null) {
      e.edges = B = B.slice();
      for (E of Vt)
        fa.call(B, E) || (B.push(E), A && (E.reactions ??= []).push(e));
    }
  } else if (!T && B === u) {
    if (B !== null)
      for (p = Fr; p < B.length; p++) gi(e, B[p]);
    if (A && Vt !== null)
      for (E of Vt) (E.reactions ??= []).push(e);
    e.edges = f;
  } else {
    var U = new Set(f);
    if (T)
      for (var D = zn; D !== null; D = D.next)
        for (E of D.records?.get(e)?.deps ?? []) U.add(E);
    var ue = T ? Array.from(U) : f;
    for (E of B ?? [])
      U.delete(E) || gi(e, E);
    if (A)
      for (E of U) (E.reactions ??= []).push(e);
    e.edges = ue;
  }
  if (s) {
    var F = (
      /** @type {Batch} */
      dr
    );
    (F.records ??= /* @__PURE__ */ new Map()).set(
      e,
      (t & 2) !== 0 ? {
        deps: f,
        dv: d,
        v: a,
        e: i,
        wv: Lu(
          /** @type {Derived} */
          e,
          F,
          a,
          i
        ),
        ac: aa
      } : { deps: f, dv: d, ac: aa }
    );
  } else
    e.deps = f, e.dv = d, (t & 2) !== 0 && (Xl(
      /** @type {Derived} */
      e,
      a,
      i
    ), dr?.records?.delete(e));
}
function Ql(e, t) {
  var n = e.dv;
  if (
    // no valid run, or one that doesn't depend on anything — which is only run again if it was invalidated
    !(n === null || n.length === 0 || // an assigned value isn't a run, see `get_view`
    (t & 67108864) !== 0)
  )
    for (var a, i = zn; i !== null; i = i.next)
      i !== dr && !i.records?.has(e) && (a ??= {
        deps: e.deps,
        dv: n.slice(),
        v: e.v,
        wv: e.wv,
        e: (t & 8388608) !== 0
      }, (i.records ??= /* @__PURE__ */ new Map()).set(e, a));
}
function zu(e) {
  if (_t === null) return e.wv;
  if ((e.f & 2) !== 0) {
    var t = (
      /** @type {Map<Derived, Derived | DerivedRecord | BatchValue>} */
      Zn
    ), n = t.get(
      /** @type {Derived} */
      e
    );
    return n !== void 0 ? n.wv : sa?.get(
      /** @type {Derived} */
      e
    ) ?? -1;
  }
  return (_t.get(e) ?? e).wv;
}
function Lu(e, t, n, a) {
  if (!a) {
    var i = (
      /** @type {DerivedRecord | undefined} */
      t.get_record(e)
    );
    if (i !== void 0 && !i.e && e.equals.call(i, n))
      return i.wv;
    if ((e.f & 8388608) === 0 && e.equals(n)) return e.wv;
  }
  return Ns(!0);
}
function eo(e, t) {
  if (e.deps = t.deps, e.dv = (e.f & 2) !== 0 ? t.dv.slice() : t.dv, (e.f & 2) !== 0) {
    var n = (
      /** @type {Derived} */
      e
    );
    n.v = t.v, n.wv = /** @type {number} */
    t.wv, n.f = (t.e ? n.f | 8388608 : n.f & -8388609) & -67108865, Ka(n);
  }
  e.ac = t.ac ?? null, t.ac = null;
}
function to(e) {
  for (var t = zn; t !== null; t = t.next)
    if (t.records?.has(e)) return !0;
  return !1;
}
function Bu(e) {
  var t = e.edges, n = e.deps;
  if (!(t === n || to(e))) {
    for (
      var a of
      /** @type {Value[]} */
      t
    )
      (n === null || !fa.call(n, a)) && gi(e, a);
    e.edges = n;
  }
}
function ro(e, t) {
  var n = e.reactions ??= [];
  fa.call(n, t) || n.push(t);
}
function gi(e, t) {
  let n = t.reactions;
  if (n !== null) {
    var a = Uo.call(n, e);
    if (a !== -1) {
      var i = n.length - 1;
      i === 0 ? n = t.reactions = null : (n[a] = n[i], n.pop());
    }
  }
  if (n === null && (t.f & 2) !== 0 && // Destroying a child effect while updating a parent effect can cause a dependency to appear
  // to be unused, when in fact it is used by the currently-updating parent. Checking `new_deps`
  // allows us to skip the expensive work of disconnecting and immediately reconnecting it
  (Vt === null || !fa.call(Vt, t))) {
    var s = (
      /** @type {Derived} */
      t
    );
    (s.f & 512) !== 0 && (s.f ^= 512, Zn?.delete(s)), s.v !== br && Ka(s), pu(s), Is(s);
  }
}
function Is(e) {
  var t = e.edges;
  if (t !== null)
    for (var n = 0; n < t.length; n++)
      gi(e, t[n]);
}
function Pa(e) {
  var t = e.f;
  if ((t & 16384) === 0) {
    Tr(e, 1024);
    var n = Xe;
    Xe = e;
    try {
      if ((t & 16777232) !== 0 ? Su(e) : Cs(e), Bl(e), (e.f & 16384) !== 0) return;
      var a = Jl(e);
      e.teardown = typeof a == "function" ? a : null, (t & 96) === 0 && (e.wv = La);
      var i;
      yl && iu && (e.f & 2048) !== 0 && e.edges;
    } finally {
      Xe = n;
    }
  }
}
async function Pu() {
  await Promise.resolve(), Et();
}
function r(e) {
  var t = e.f, n = (t & 2) !== 0, a = !1, i = null;
  if (Ye !== null && !tn) {
    var s = Xe !== null && (Xe.f & 16384) !== 0;
    if (!s && (dn === null || !dn.has(e))) {
      a = n && (e.f & 512) === 0 && (Ye.f & 512) !== 0;
      var l = Ye.deps;
      if ((Ye.f & 2097152) !== 0)
        e.rv < Jn && (e.rv = Jn, Vt === null && l !== null && l[Fr] === e ? Fr++ : Vt === null ? Vt = [e] : Vt.push(e));
      else {
        i = Ye;
        var u = Ye.edges;
        (u === null || !fa.call(u, e)) && (Ye.edges = u === null ? [e] : [...u, e]), ro(e, Ye);
      }
    }
  }
  if (Tn) {
    var f = ao(e);
    if (f !== void 0) {
      if (f.e) throw f.v;
      return f.v;
    }
  }
  var d;
  if (n) {
    var p = (
      /** @type {Derived} */
      e
    ), E = (p.f & 32768) === 0;
    if (a && (p.f |= 512), (t & 512) === 0 && !E && fn === 0) {
      fn = 1;
      try {
        _t === null ? za(p) : d = di(p);
      } finally {
        Fu();
      }
    } else _t === null ? za(p) : d = di(p);
    if (d !== void 0 && (p.f & 512) === 0 && Ye !== null && !tn && (Ye.f & 2097152) !== 0) {
      var T = (sa ??= /* @__PURE__ */ new Map()).get(p);
      sa.set(p, T === void 0 || T === d.wv ? d.wv : -1);
    }
    a && !E && ($l(p), no(p));
  } else _t !== null && (d = _t.get(e));
  if (i !== null && Vu(i, e, d === void 0 ? e.wv : d.wv), d !== void 0 && d !== e) {
    if (d.e) throw d.v;
    return d.v;
  }
  if ((e.f & 8388608) !== 0)
    throw e.v;
  return e.v;
}
function Vu(e, t, n) {
  var a = Wl(e), i = a.deps;
  a.dv !== null && (i === null || !fa.call(i, t)) && (a.deps = i === null ? [t] : [...i, t], a.dv.push(n));
}
function no(e) {
  if (e.f |= 512, e.edges !== null)
    for (const t of e.edges)
      ro(t, e), (t.f & 2) !== 0 && (t.f & 512) === 0 && ($l(
        /** @type {Derived} */
        t
      ), no(
        /** @type {Derived} */
        t
      ));
}
function ao(e) {
  var t = e.wv > Ti ? void 0 : Pt?.reverted_values.get(e);
  if ((e.f & 2) === 0) return t;
  var n = (
    /** @type {Derived} */
    e
  ), a = (Pt ?? vi()).derived_cache, i = a.get(n);
  if (i !== void 0) return i;
  var s = t ?? _t?.get(n), l = s === void 0 ? (n.f & 67108864) !== 0 : s.assigned, u = s === void 0 && !l ? n.dv : null, f = n.deps ?? [], d = l || u !== null, p = u?.length ?? f.length;
  s ??= {
    v: n.v,
    wv: n.wv,
    e: (n.f & 8388608) !== 0,
    assigned: (n.f & 67108864) !== 0
  };
  for (var E = 0; d && E < p; E++) {
    var T = io(f[E]);
    d = u === null ? T <= s.wv : T === u[E];
  }
  return d ? i = s : (ki(n), i = Hl, s.wv < i.wv && !s.e && !i.e && n.equals.call(s, i.v) && (i.wv = s.wv)), a.set(n, i), i;
}
function io(e) {
  return (ao(e) ?? _t?.get(e) ?? e).wv;
}
function Za(e) {
  var t = tn;
  try {
    return tn = !0, e();
  } finally {
    tn = t;
  }
}
function Yu(e) {
  if (!(typeof e != "object" || !e || e instanceof EventTarget)) {
    if (Mn in e)
      ds(e);
    else if (!Array.isArray(e))
      for (let t in e) {
        const n = e[t];
        typeof n == "object" && n && Mn in n && ds(n);
      }
  }
}
function ds(e, t = /* @__PURE__ */ new Set()) {
  if (typeof e == "object" && e !== null && // We don't want to traverse DOM elements
  !(e instanceof EventTarget) && !t.has(e)) {
    t.add(e), e instanceof Date && e.getTime();
    for (let a in e)
      try {
        ds(e[a], t);
      } catch {
      }
    const n = Ei(e);
    if (n !== Object.prototype && n !== Array.prototype && n !== Map.prototype && n !== Set.prototype && n !== Date.prototype) {
      const a = kl(n);
      for (let i in a) {
        const s = a[i].get;
        if (s)
          try {
            s.call(e);
          } catch {
          }
      }
    }
  }
}
function Vi(e) {
  return (_t?.get(e) ?? e).v;
}
function Js(e) {
  var t = Tn && e.wv <= Ti ? Pt?.reverted_values.get(e) : void 0;
  return (t ?? _t?.get(e) ?? e).v;
}
function ar(e) {
  if (typeof e != "object" || e === null || Mn in e || gl in e)
    return e;
  const t = Ei(e);
  if (t !== Tl && t !== jo)
    return e;
  var n = /* @__PURE__ */ new Map(), a = Ga(e), i = /* @__PURE__ */ N(0), s = Xn, l = (f) => {
    if (Xn === s)
      return f();
    var d = Ye, p = Xn;
    cn(null), Ks(s);
    var E = f();
    return cn(d), Ks(p), E;
  };
  a && n.set("length", /* @__PURE__ */ N(
    /** @type {any[]} */
    e.length
  ));
  var u = (f, d) => l(() => {
    var p = d?.writable ? d.value : br, E = /* @__PURE__ */ N(p);
    try {
      E.v = ar(p);
    } catch {
    }
    return E;
  });
  return new Proxy(
    /** @type {any} */
    e,
    {
      defineProperty(f, d, p) {
        (!("value" in p) || p.configurable === !1 || p.enumerable === !1 || p.writable === !1) && tu(), Fa(i);
        var E = n.get(d);
        return E === void 0 ? l(() => {
          var T = /* @__PURE__ */ N(p.value);
          return n.set(d, T), T;
        }) : On(E, p.value, !0), !0;
      },
      deleteProperty(f, d) {
        Fa(i);
        var p = n.get(d);
        return p === void 0 && d in f && (p = u(d, In(f, d)), n.set(d, p)), p !== void 0 && (On(p, br), Ys(i)), !0;
      },
      get(f, d, p) {
        if (d === Mn)
          return e;
        var E = n.get(d), T = d in f;
        if (E === void 0 && (!T || In(f, d)?.writable) && (E = l(() => {
          var B = ar(T ? f[d] : br), U = /* @__PURE__ */ N(B);
          return U;
        }), n.set(d, E)), E !== void 0) {
          var A = r(E);
          return A === br ? void 0 : A;
        }
        return Reflect.get(f, d, p);
      },
      getOwnPropertyDescriptor(f, d) {
        this.has?.(f, d);
        var p = Reflect.getOwnPropertyDescriptor(f, d), E = n.get(d);
        if (E !== void 0) {
          var T = r(E);
          if (T === br)
            return;
          if (p && "value" in p)
            p.value = T;
          else
            return {
              enumerable: !0,
              configurable: !0,
              value: T,
              writable: !0
            };
        }
        return p;
      },
      has(f, d) {
        if (d === Mn)
          return !0;
        var p = n.get(d), E = p === void 0 && Reflect.has(f, d);
        if (p !== void 0 || (Xe !== null || Ye !== null) && (!E || In(f, d)?.writable)) {
          p === void 0 && (p = l(() => {
            var A = E ? ar(f[d]) : br, B = /* @__PURE__ */ N(A);
            return B;
          }), n.set(d, p));
          var T = r(p);
          return T !== br;
        }
        return E;
      },
      set(f, d, p, E) {
        Fa(i);
        var T = n.get(d), A = d in f;
        if (a && d === "length")
          for (var B = p; B < Vi(
            /** @type {Source<number>} */
            T
          ); B += 1) {
            var U = n.get(B + "");
            U === void 0 && B in f && (U = u(B + "", In(f, B)), n.set(B + "", U)), U !== void 0 && On(U, br);
          }
        var D = In(f, d);
        if (T === void 0)
          (!A || D?.writable) && (T = u(d, D), On(T, ar(p)), n.set(d, T));
        else {
          A = Vi(T) !== br;
          var ue = l(() => ar(p));
          On(T, ue);
        }
        if (D?.set && D.set.call(E, p), !A) {
          if (a && typeof d == "string") {
            var F = (
              /** @type {Source<number>} */
              n.get("length")
            ), V = Number(d);
            Number.isInteger(V) && V >= Vi(F) && On(F, V + 1);
          }
          Ys(i);
        }
        return !0;
      },
      ownKeys(f) {
        r(i);
        var d = Reflect.ownKeys(f).filter((T) => {
          var A = n.get(T);
          return A === void 0 || Js(A) !== br;
        });
        for (var [p, E] of n)
          Js(E) !== br && !(p in f) && d.push(p);
        return d;
      },
      setPrototypeOf() {
        ru();
      }
    }
  );
}
function Xs(e) {
  try {
    if (e !== null && typeof e == "object" && Mn in e)
      return e[Mn];
  } catch {
  }
  return e;
}
function $s(e, t) {
  return Object.is(Xs(e), Xs(t));
}
var Qs, so = Al, lo = Al;
function Uu() {
  if (Qs === void 0) {
    Qs = window;
    var e = Element.prototype, t = Node.prototype, n = Text.prototype;
    so = In(t, "firstChild").get, lo = In(t, "nextSibling").get, Ps(e) && (e[ts] = void 0, e[ml] = null, e[rs] = void 0, e.__e = void 0), Ps(n) && (n[ns] = void 0);
  }
}
function ju(e) {
  return document.createTextNode(e);
}
function Va() {
  return document.createTextNode("");
}
function da() {
  return document.createTextNode("");
}
// @__NO_SIDE_EFFECTS__
function Nr(e) {
  return (
    /** @type {TemplateNode | null} */
    so.call(e)
  );
}
// @__NO_SIDE_EFFECTS__
function pn(e) {
  return (
    /** @type {TemplateNode | null} */
    lo.call(e)
  );
}
function x(e, t) {
  if (!De)
    return /* @__PURE__ */ Nr(e);
  var n = /* @__PURE__ */ Nr(Fe);
  if (n === null)
    n = /** @type {TemplateNode} */
    vn(Fe, Va());
  else if (t && _n(n) !== Ua) {
    var a = Va();
    return Vn(n, a), Or(a), a;
  }
  return t && Ri(
    /** @type {Text} */
    n
  ), Or(n), n;
}
function ce(e, t = !1) {
  if (!De) {
    var n = /* @__PURE__ */ Nr(e);
    return Hu(n) && Qn(n) === "" ? /* @__PURE__ */ pn(n) : n;
  }
  if (t) {
    if (_n(Fe) !== Ua) {
      var a = Va();
      return Fe && Vn(Fe, a), Or(a), a;
    }
    Ri(
      /** @type {Text} */
      Fe
    );
  }
  return Fe;
}
function y(e, t = !1) {
  if (!De)
    return /* @__PURE__ */ Nr(e);
  var n = x(e, t);
  return g(e), n;
}
function o(e, t = 1, n = !1) {
  let a = De ? Fe : e;
  for (var i; t--; )
    i = a, a = /** @type {TemplateNode} */
    /* @__PURE__ */ pn(a);
  if (!De)
    return a;
  if (n) {
    if (_n(a) !== Ua) {
      var s = Va();
      return a === null ? i && qu(i, s) : Vn(a, s), Or(s), s;
    }
    Ri(
      /** @type {Text} */
      a
    );
  }
  return Or(a), a;
}
function oo(e) {
  e.textContent = "";
}
function uo() {
  if ($n === null) return !1;
  var e = (
    /** @type {Effect} */
    Xe.f
  );
  return (e & 32768) !== 0;
}
function fo(e, t, n) {
  return (
    /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
    n ? document.createElement(e, { is: n }) : document.createElement(e)
  );
}
function Ya() {
  return document.createDocumentFragment();
}
function Gu(e = "") {
  return document.createComment(e);
}
function co(e, t, n = "") {
  if (t.startsWith("xlink:")) {
    e.setAttributeNS("http://www.w3.org/1999/xlink", t, n);
    return;
  }
  return e.setAttribute(t, n);
}
function Ri(e) {
  if (
    /** @type {string} */
    e.nodeValue.length < 65536
  )
    return;
  let t = e.nextSibling;
  for (; t !== null && _n(t) === Ua; )
    t.remove(), e.nodeValue += /** @type {string} */
    t.nodeValue, t = e.nextSibling;
}
function Hu(e) {
  return e instanceof Comment;
}
function _n(e) {
  if (e != null)
    return e.nodeType;
}
function Ms(e) {
  return e.nodeName;
}
function zs(e) {
  return (
    /** @type {TemplateNode | null} */
    e.lastChild
  );
}
function vo(e) {
  return (
    /** @type {TemplateNode | null} */
    e.parentNode
  );
}
function vn(e, t) {
  return e.appendChild(t);
}
function Vn(e, t) {
  e.before(t);
}
function qu(e, t) {
  e.after(t);
}
function Ls(e) {
  e.remove();
}
function Ku(e, t) {
  return (
    /** @type {ChildNode} */
    e.removeChild(t)
  );
}
function Wu(e, t) {
  e.nodeValue = t;
}
function Qn(e) {
  return e.nodeValue;
}
function Ci(e, t) {
  return e.getAttribute(t);
}
function Ai(e, t) {
  e.removeAttribute(t);
}
function fs(e, t) {
  return e.hasAttribute(t);
}
function Zu(e, t) {
  e.innerHTML = t;
}
function po(e, t) {
  return document.importNode(e, t);
}
function _o(e, t, n, a) {
  e.addEventListener(t, n, a);
}
function Ju(e, t, n, a) {
  e.removeEventListener(t, n, a);
}
function Xu(e, t, n, a) {
  e.style.setProperty(t, n, a);
}
function Qu(e, t) {
  e.style.removeProperty(t);
}
function ed(e, t) {
  e.style.cssText = t;
}
function td(e, t, n) {
  e.classList.toggle(t, n);
}
Uu();
const rd = "5";
typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add(rd);
const nd = ':host{display:block}.bar{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px}.bar.start{justify-content:flex-start;gap:8px}.tabs{display:flex;gap:6px;flex-wrap:wrap}.tab{min-height:var(--nx-tap, 44px);padding:0 16px;border-radius:var(--nx-radius-sm, 8px);border:1px solid transparent;background:transparent;color:var(--nx-muted, #697584);font:inherit;cursor:pointer}.tab:hover{color:var(--nx-ink, #18222e)}.tab.active{background:var(--nx-soft, #e7f2eb);color:var(--nx-accent, #286854);font-weight:600}.panel{background:var(--nx-panel, #fff);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius, 14px);padding:var(--nx-pad, 18px);margin-bottom:14px}h2,h3{margin:0 0 10px;font-size:1.05rem}.detail-title{font-size:1.2rem;display:flex;align-items:center;gap:10px;flex-wrap:wrap}.row{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-bottom:14px}.card{background:var(--nx-panel, #fff);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius, 14px);padding:var(--nx-pad, 18px);display:flex;flex-direction:column;gap:2px;color:var(--nx-muted, #697584)}.num{font-size:1.8rem;font-weight:700;color:var(--nx-ink, #18222e)}.kv{display:grid;grid-template-columns:minmax(120px,max-content) 1fr;gap:6px 18px;margin:0}.kv dt{color:var(--nx-muted, #697584)}.kv dd{margin:0;overflow-wrap:anywhere}.mono{font-family:var(--nx-mono, ui-monospace, Menlo, monospace);font-size:.9em}.muted{color:var(--nx-muted, #697584)}.small{font-size:.85em;margin:8px 0 0}.list{margin:0;padding-left:18px}.badge{display:inline-block;padding:2px 10px;border-radius:99px;font-size:.8rem;font-weight:600;background:var(--nx-line, #e2e7ec);color:var(--nx-ink, #18222e)}.badge.ok{background:var(--nx-soft, #e7f2eb);color:var(--nx-accent, #286854)}.badge.warn{background:var(--nx-amberbg, #fff5e3);color:var(--nx-amber, #926117)}.badge.bad{background:var(--nx-redbg, #fdecea);color:var(--nx-red, #b3261e)}.meters{display:grid;gap:14px;margin-bottom:14px}.meter{height:10px;border-radius:99px;background:var(--nx-line, #e2e7ec);overflow:hidden;margin-top:4px}.meter span{display:block;height:100%;background:var(--nx-accent, #286854)}.table-wrap{overflow-x:auto}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--nx-line, #e2e7ec);vertical-align:top}th{color:var(--nx-muted, #697584);font-weight:600;font-size:.85rem}.link{display:inline-flex;align-items:flex-start;background:none;border:0;padding:0;min-height:44px;font:inherit;font-weight:600;color:var(--nx-accent, #286854);cursor:pointer;text-align:left}.link:hover{text-decoration:underline}.alert{background:var(--nx-redbg, #fdecea);color:var(--nx-red, #b3261e);border-radius:var(--nx-radius-sm, 8px);padding:12px 14px;margin:0 0 14px}.alert p{margin:0 0 8px}.btn{min-height:var(--nx-tap, 44px);padding:0 16px;border-radius:var(--nx-radius-sm, 8px);border:1px solid var(--nx-line, #e2e7ec);background:var(--nx-panel, #fff);color:var(--nx-ink, #18222e);font:inherit;cursor:pointer}.btn:hover{border-color:var(--nx-accent, #286854)}.btn:focus-visible,.tab:focus-visible,.link:focus-visible,select:focus-visible,.log:focus-visible{outline:2px solid var(--nx-accent, #286854);outline-offset:2px}.tail{display:flex;align-items:center;gap:8px;color:var(--nx-muted, #697584)}select{min-height:36px;border-radius:var(--nx-radius-sm, 8px);border:1px solid var(--nx-line, #e2e7ec);background:var(--nx-panel, #fff);color:var(--nx-ink, #18222e);font:inherit;padding:0 8px}.log{margin:10px 0 0;max-height:480px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;background:var(--nx-bg, #f5f6f8);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius-sm, 8px);padding:12px;font-family:var(--nx-mono, ui-monospace, Menlo, monospace);font-size:.85rem}.app-row{overflow-wrap:anywhere}.app-row .link{align-items:center;font-size:1.04rem;overflow-wrap:anywhere}.identity,.controls,.symbol,.launch{display:flex;align-items:center;gap:10px}.identity,.identity>div{min-width:0}.controls{flex-wrap:wrap;margin-top:12px}.symbol{width:44px;height:44px;flex-shrink:0;justify-content:center;color:var(--nx-accent);background:var(--nx-soft);border-radius:var(--nx-radius-sm,8px)}.launch{text-decoration:none;color:var(--nx-accent);font-weight:600;box-sizing:border-box}.danger{color:var(--nx-red,#b3261e)}.confirm{padding:14px;margin-top:12px;background:var(--nx-bg);border-radius:var(--nx-radius-sm,8px)}.confirm input{display:block;margin-top:6px;max-width:100%;width:28em;box-sizing:border-box;padding:10px;border:1px solid var(--nx-line);border-radius:8px;font:inherit;color:inherit;background:var(--nx-panel)}button:disabled{opacity:.55;cursor:default}.check-row{border-top:1px solid var(--nx-line);margin-top:12px;padding-top:12px;overflow-wrap:anywhere}.check-row .controls,.controls .small{margin-top:0}.tabs{position:relative}.submenu{position:absolute;top:calc(100% + 4px);left:0;z-index:5;display:grid;min-width:205px;background:var(--nx-panel);border:1px solid var(--nx-line);border-radius:12px;padding:6px;box-shadow:0 10px 24px #13263c1a}.submenu button{text-align:left}.submenu button:hover,.picks button[aria-pressed=true]{background:var(--nx-soft);color:var(--nx-accent)}.toolbar,.groupbar,.tools,.foot,.tagline,.picks,.summary{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.toolbar input{flex:1 1 230px}.toolbar select{min-height:44px;max-width:100%}input{box-sizing:border-box;font:inherit;color:inherit;min-width:0;max-width:100%;border:1px solid var(--nx-line);border-radius:8px;background:var(--nx-panel);padding:10px 12px;min-height:44px}.summary{font-size:.84rem;margin:12px 0 16px}.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,302px),1fr));gap:14px;align-items:start}.tile{display:flex;flex-direction:column;gap:12px;margin:0;padding:16px 16px 4px;min-width:0}.tile .row{flex-wrap:nowrap;align-items:flex-start}.tile .link{min-height:24px;color:inherit;max-width:100%}.tile .symbol{font-size:1.55rem}.tile .badge{flex-shrink:0}.subtitle{font-size:.83rem;margin-top:3px}.foot{min-height:26px;font-size:.86rem;justify-content:space-between}.foot:empty{display:none}.foot .small{margin:0;font-size:inherit}.groupbar{margin:22px 0 10px;font-size:1rem}.groupbar:after{content:"";height:1px;background:var(--nx-line);flex:1;order:1}.groupbar .plain{order:2}.groupname,.plain,.tagline button{background:none;color:inherit;border:none;cursor:pointer;font:inherit;padding:0;overflow-wrap:anywhere}.groupname{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-weight:650;min-height:38px;min-width:0}.groupname:disabled{opacity:1}.tools{border-top:1px solid var(--nx-line);justify-content:space-between;gap:4px}.plain,.tagline button{font-size:.82rem;color:var(--nx-muted);min-height:38px}.plain:hover,.tagline button:hover,.tagline button[aria-pressed=true]{color:var(--nx-accent);text-decoration:underline}.tagline button{min-height:24px;background:var(--nx-bg);border-radius:6px;padding:2px 7px;max-width:100%}button.badge{cursor:pointer;border:none;min-height:26px}.extra{line-height:1.6;font-size:.9rem}.tile .controls{margin:0 0 12px;gap:6px}.tile .btn{font-size:.87rem;padding:0 10px}dialog{background:var(--nx-panel);color:var(--nx-ink);padding:22px;border:1px solid var(--nx-line);border-radius:16px;box-sizing:border-box;width:min(480px,94vw);max-height:90dvh;overflow:auto;overflow-wrap:anywhere}dialog::backdrop{background:#12233573}dialog label{display:grid;gap:6px;margin-top:14px;font-weight:550}dialog input,dialog select{font-weight:400;width:100%}.picks{margin-top:8px;gap:6px}.picks .btn{min-height:36px;padding:0 9px;font-size:.93rem}.primary{color:var(--nx-panel);background:var(--nx-accent)}@media(max-width:600px){.toolbar input{flex-basis:100%}.toolbar>*{flex:auto}.bar .btn,.tab,.toolbar .btn{padding:0 10px;font-size:.9rem}.plain{min-height:44px}.kv{grid-template-columns:1fr}.groupname{gap:6px}.tile{padding:12px 12px 2px}}dialog fieldset{margin:16px 0 0;padding:8px 12px;border:1px solid var(--nx-line);border-radius:8px;min-width:0}.members{max-height:24vh;overflow:auto}.members label{display:flex;align-items:center;margin:0;font-weight:400;cursor:pointer;min-height:36px}.members input{width:18px;height:18px;min-height:18px;flex-shrink:0;accent-color:var(--nx-accent)}.preferences,.modes,.markers,.usage,.pins,.sortline,.mini{display:flex;align-items:center}.preferences,.pins,.usage{flex-wrap:wrap;gap:10px}.preferences{justify-content:space-between;padding:10px}.modes{gap:2px;background:var(--nx-bg);border-radius:10px;padding:3px;flex-wrap:wrap}.modes .tab{padding:0 12px;min-height:36px;font-size:.88rem}.modes [aria-pressed=true],.toolbar [aria-pressed=true]{color:var(--nx-accent);background:var(--nx-soft);font-weight:600}.markers{flex:none;gap:1px}.markers .badge{margin-left:5px}.mini,.grip{color:var(--nx-muted);background:none;border:0;border-radius:6px;cursor:pointer;font:inherit;min-height:30px}.mini{justify-content:center;min-width:28px;padding:0 4px;font-size:1.15rem}.mini:hover,.mini[aria-pressed=true],.grip:hover{background:var(--nx-soft);color:var(--nx-accent)}.star[aria-pressed=true]{color:var(--nx-amber);background:var(--nx-amberbg)}.pins{font-size:.87rem;margin:14px 0}.pins .btn{min-height:36px;max-width:100%;overflow-wrap:anywhere;padding:0 12px}.pins span{color:var(--nx-muted);font-size:.72rem}.pins .online{color:var(--nx-accent)}.grip{cursor:grab;font-size:.88rem}.sortline{border-bottom:1px dashed var(--nx-line);padding-bottom:5px;gap:6px}.sortline .grip{margin-right:auto}.sorting .groupbar{border:1px dashed var(--nx-line);border-radius:10px;padding:6px}.sorting .target{outline:2px solid var(--nx-accent);background:var(--nx-soft)}.symbol img{width:36px;height:36px;object-fit:contain}.groupname img{vertical-align:middle}.usage{font-size:.8rem;color:var(--nx-muted);font-variant-numeric:tabular-nums;gap:5px 12px}.usage b{font-weight:550;color:var(--nx-ink)}.tile .identity{flex:1}.tile .subtitle,.tile .identity .link{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tile .identity>div{flex:1}.tiles{grid-template-columns:repeat(auto-fill,minmax(min(100%,345px),1fr))}.compact .tiles,.listing .tiles{grid-template-columns:minmax(0,1fr);gap:6px}.listing .tile,.compact .tile{display:grid;grid-template-columns:minmax(310px,1.3fr) minmax(110px,.7fr) minmax(240px,1fr);align-items:center;padding:12px 16px;gap:6px 16px}.listing .tile>.row,.compact .tile>.row{grid-column:1;grid-row:1;align-items:center}:is(.listing,.compact) .foot{grid-column:2;grid-row:1;justify-content:flex-start}:is(.listing,.compact) .tools{grid-column:3;grid-row:1;justify-content:flex-end;gap:12px;border:0}:is(.listing,.compact) .tile>:is(.controls,.confirm,.extra,.sortline){grid-column:1/-1}:is(.listing,.compact) .usage{grid-column:2/-1}.listing .tagline{grid-column:1}.compact .tile{padding:5px 12px;border-radius:9px}.compact .tile .symbol{width:30px;height:30px;font-size:1.15rem}.compact .tile .symbol img,.compact .tile .symbol svg{width:22px;height:22px}.compact .tile .subtitle,.compact .tagline{display:none}.compact .tile .link{font-size:.92rem}.compact .tile .plain{min-height:30px}.compact .tiles{gap:3px}@media(max-width:1080px){:is(.listing,.compact) .tile{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}:is(.listing,.compact) .tools{grid-column:2;grid-row:1}:is(.listing,.compact) .foot{grid-column:1;grid-row:auto}:is(.listing,.compact) .usage{grid-column:2}.listing .tagline{grid-column:1/-1}}@media(max-width:880px){:is(.listing,.compact) .tile{display:flex;align-items:stretch}:is(.listing,.compact) .tools{justify-content:space-between;gap:4px}.compact .tools .plain{min-height:34px}}@media(max-width:480px){.modes .tab{padding:0 9px}.tile .symbol{width:32px;height:32px;font-size:1.25rem}.tile .symbol img{width:28px;height:28px}.tile .row,.tile .identity{gap:6px}.tile .badge{font-size:.74rem;padding:3px 6px}.markers .badge{margin-left:2px}.tile .identity .link{white-space:normal;text-overflow:clip}}.toolbar{margin-bottom:10px}.fold{margin-top:5px}.fold+div .groupbar:first-child{margin-top:4px}@media(max-width:880px){.compact .tile{display:grid;grid-template-columns:1fr auto;gap:3px 8px;padding:8px 10px}.compact .tile>.row,.compact .usage,.compact .tools.opened{grid-column:1/-1}.compact .tools:not(.opened) .plain:not(:last-child){display:none}.compact .tools:not(.opened){grid-row:3;grid-column:2}.compact .foot{grid-row:3}.compact .tools.opened{grid-row:auto}.compact .usage{font-size:.77rem}}.group-dialog h3{margin:18px 0 6px;font-size:15px}.group-dialog p{margin:8px 0 16px;line-height:1.55}.group-dialog>.controls{margin-top:22px;justify-content:flex-end}.group-dialog select{min-width:0}.markers input[type=checkbox]{width:18px;height:18px;accent-color:var(--nx-accent);cursor:pointer}.time-fields{display:grid;grid-template-columns:1fr 1fr;gap:12px}.time-fields>*{min-width:0}.week{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin:18px 0}.week .btn{padding:9px 0;min-width:0}.week .btn[aria-pressed=true]{background:var(--nx-accent,#216653);color:#fff}.timer-targets{max-height:28vh;overflow:auto;margin:8px 0}.timer-targets label{display:flex;align-items:center;margin:0;padding:9px;gap:10px;cursor:pointer}.timer-targets label:has(:checked){background:var(--nx-soft,#40796b19)}.timer-targets input{width:18px;height:18px;flex-shrink:0;accent-color:var(--nx-accent)}dialog[aria-labelledby=timer-title] .controls{justify-content:flex-end;margin-top:18px}';
let Ta = null;
function ad(e) {
  e && (Ta || (Ta = new CSSStyleSheet(), Ta.replaceSync(nd)), e.adoptedStyleSheets.includes(Ta) || (e.adoptedStyleSheets = [...e.adoptedStyleSheets, Ta]));
}
function id(e) {
  return class extends e {
    constructor() {
      super(), ad(this.$$shadowRoot ?? this.shadowRoot);
    }
  };
}
const sd = ["touchstart", "touchmove"];
function ld(e) {
  return sd.includes(e);
}
const Sa = /* @__PURE__ */ Symbol("events"), ai = /* @__PURE__ */ Symbol("propagation stopped at"), ho = /* @__PURE__ */ new Set(), cs = /* @__PURE__ */ new Set();
function od(e, t, n, a = {}) {
  function i(...s) {
    var l = (
      /** @type {Event} */
      s[0]
    );
    if (a.capture || vs.call(t, l), a.capture || l[ai] !== t)
      return Gl(() => n?.call(this, l));
  }
  return _o(t, e, i, a), i;
}
function sn(e, t, n, a, i) {
  var s = { capture: a, passive: i }, l = od(e, t, n, s);
  // if there's a renderer we will never add to body, window or document.
  (t === document.body || // @ts-ignore
  t === window || // @ts-ignore
  t === document || // Firefox has quirky behavior, it can happen that we still get "canplay" events when the element is already removed
  t instanceof HTMLMediaElement) && ks(() => {
    Ju(t, e, l, s);
  });
}
function M(e, t, n) {
  (t[Sa] ??= {})[e] = n;
}
function Si(e) {
  for (var t = 0; t < e.length; t++)
    ho.add(e[t]);
  for (var n of cs)
    n(e);
}
const ri = /* @__PURE__ */ new Map();
function ud(e) {
  var t = /* @__PURE__ */ new Set(), n = (a) => {
    for (var i = 0; i < a.length; i++) {
      var s = a[i];
      if (!t.has(s)) {
        t.add(s);
        var l = ld(s);
        for (const d of [e, document]) {
          var u = ri.get(d);
          u === void 0 && (u = /* @__PURE__ */ new Map(), ri.set(d, u));
          var f = u.get(s);
          f === void 0 ? (d.addEventListener(s, vs, { passive: l }), u.set(s, 1)) : u.set(s, f + 1);
        }
      }
    }
  };
  return n(xi(ho)), cs.add(n), () => {
    for (var a of t)
      for (const l of [e, document]) {
        var i = (
          /** @type {Map<string, number>} */
          ri.get(l)
        ), s = (
          /** @type {number} */
          i.get(a)
        );
        --s == 0 ? (l.removeEventListener(a, vs), i.delete(a), i.size === 0 && ri.delete(l)) : i.set(a, s);
      }
    cs.delete(n);
  };
}
let Yi = null, Ui = !1;
function vs(e) {
  var t = this, n = e.cancelBubble;
  if (!(n && e[ai] === t)) {
    n || delete e[ai];
    var a = (
      /** @type {Node} */
      t.ownerDocument
    ), i = e.type, s = e.composedPath?.() || [], l = (
      /** @type {null | Element} */
      s[0] || e.target
    );
    Yi = e, Ui || (Ui = !0, setTimeout(() => {
      Ui = !1, Yi = null;
    }));
    var u = 0, f = Yi === e && e[Sa];
    if (f) {
      var d = s.indexOf(f);
      if (d !== -1 && (t === document || t === /** @type {any} */
      window)) {
        e[Sa] = t;
        return;
      }
      var p = s.indexOf(t);
      if (p === -1)
        return;
      d <= p && (u = d);
    }
    if (l = /** @type {Element} */
    s[u] || e.target, l !== t) {
      Ma(e, "currentTarget", {
        configurable: !0,
        get() {
          return l || a;
        }
      });
      var E = Ye, T = Xe;
      cn(null), Pn(null);
      try {
        for (var A, B = []; l !== null && l !== t; ) {
          try {
            var U = l[Sa]?.[i];
            U != null && (!/** @type {any} */
            l.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
            // -> the target could not have been disabled because it emits the event in the first place
            e.target === l) && U.call(l, e);
          } catch (D) {
            A ? B.push(D) : A = D;
          }
          if (e.cancelBubble) {
            n || (e[ai] = t);
            break;
          }
          u++, l = u < s.length ? (
            /** @type {Element} */
            s[u]
          ) : null;
        }
        if (A) {
          for (let D of B)
            queueMicrotask(() => {
              throw D;
            });
          throw A;
        }
      } finally {
        l = null, e[Sa] = t, delete e.currentTarget, cn(E), Pn(T);
      }
    }
  }
}
const dd = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
    /** @param {string} html */
    createHTML: (e) => e
  })
);
function fd(e) {
  return (
    /** @type {string} */
    dd?.createHTML(e) ?? e
  );
}
function go(e) {
  var t = fo("template");
  return Zu(t, fd(e.replaceAll("<!>", "<!---->"))), t.content;
}
function rn(e, t) {
  var n = (
    /** @type {Effect} */
    Xe
  );
  n.nodes === null && (n.nodes = { start: e, end: t, a: null, t: null });
}
// @__NO_SIDE_EFFECTS__
function _(e, t) {
  var n = (t & xl) !== 0, a, i = !e.startsWith("<!>");
  return () => {
    if (De)
      return rn(Fe, null), Fe;
    a === void 0 && (a = go(i ? e : "<!>" + e), n || (a = /** @type {TemplateNode} */
    /* @__PURE__ */ Nr(a)));
    var s = (
      /** @type {TemplateNode} */
      po(a, !0)
    );
    if (n) {
      var l = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ Nr(s)
      ), u = (
        /** @type {TemplateNode} */
        zs(s)
      );
      rn(l, u);
    } else
      rn(s, s);
    return s;
  };
}
// @__NO_SIDE_EFFECTS__
function cd(e, t, n = "svg") {
  var a = !e.startsWith("<!>"), i = (t & xl) !== 0, s = `<${n}>${a ? e : "<!>" + e}</${n}>`, l;
  return () => {
    if (De)
      return rn(Fe, null), Fe;
    if (!l) {
      var u = (
        /** @type {DocumentFragment} */
        go(s)
      ), f = (
        /** @type {Element} */
        /* @__PURE__ */ Nr(u)
      );
      if (i)
        for (l = Ya(); /* @__PURE__ */ Nr(f); )
          vn(
            l,
            /** @type {TemplateNode} */
            /* @__PURE__ */ Nr(f)
          );
      else
        l = /** @type {Element} */
        /* @__PURE__ */ Nr(f);
    }
    var d = (
      /** @type {TemplateNode} */
      po(l, !0)
    );
    if (i) {
      var p = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ Nr(d)
      ), E = (
        /** @type {TemplateNode} */
        zs(d)
      );
      rn(p, E);
    } else
      rn(d, d);
    return d;
  };
}
// @__NO_SIDE_EFFECTS__
function hn(e, t) {
  return /* @__PURE__ */ cd(e, t, "svg");
}
function Nn(e = "") {
  if (!De) {
    var t = ju(e + "");
    return rn(t, t), t;
  }
  var n = Fe;
  return _n(n) !== Ua ? (Vn(n, n = Va()), Or(n)) : Ri(
    /** @type {Text} */
    n
  ), rn(n, n), n;
}
function xn() {
  if (De)
    return rn(Fe, null), Fe;
  var e = Ya(), t = Gu(""), n = da();
  return vn(e, t), vn(e, n), rn(t, n), e;
}
function c(e, t) {
  if (De) {
    var n = (
      /** @type {Effect & { nodes: EffectNodes }} */
      Xe
    );
    ((n.f & 32768) === 0 || n.nodes.end === null) && (n.nodes.end = Fe), bi();
    return;
  }
  e !== null && Vn(
    e,
    /** @type {Node} */
    t
  );
}
var vd = 589824;
class pd {
  /** @type {Boundary | null} */
  parent;
  is_pending = !1;
  /**
   * API-level transformError transform function. Transforms errors before they reach the `failed` snippet.
   * Inherited from parent boundary, or defaults to identity.
   * @type {(error: unknown) => unknown}
   */
  transform_error;
  /** @type {TemplateNode} */
  #e;
  /** @type {TemplateNode | null} */
  #r = De ? Fe : null;
  /** @type {BoundaryProps} */
  #t;
  /** @type {((anchor: Node) => void)} */
  #a;
  /** @type {Effect} */
  #i;
  /** @type {Effect | null} */
  #s = null;
  /** @type {Effect | null} */
  #n = null;
  /** @type {Effect | null} */
  #l = null;
  /** @type {DocumentFragment | null} */
  #u = null;
  /**
   * The number of pending async deriveds/expressions. Public so that `pending()` can
   * create the `effect_pending` source with the current count
   */
  local_pending_count = 0;
  #T = !1;
  /**
   * User effects created inside this boundary. They will run when the boundary is revealed
   * @type {Effect[]}
   */
  #d = [];
  /**
   * A source containing the number of pending async deriveds/expressions.
   * Only created if `$effect.pending()` is used inside the boundary,
   * otherwise updating the source results in needless `Batch.ensure()`
   * calls followed by no-op flushes. Created and cleared by `pending()` (outside the class, so
   * that `createSubscriber` is tree-shaken when `$effect.pending()` is unused)
   * @type {Source<number> | null}
   */
  effect_pending = null;
  /**
   * Subscribes the current reaction to `effect_pending`. Created by `pending()` on first use
   * @type {(() => void) | null}
   */
  effect_pending_subscriber = null;
  /**
   * @param {TemplateNode} node
   * @param {BoundaryProps} props
   * @param {((anchor: Node) => void)} children
   * @param {((error: unknown) => unknown) | undefined} [transform_error]
   */
  constructor(t, n, a, i) {
    this.#e = t, this.#t = n, this.#a = (s) => {
      var l = (
        /** @type {Effect} */
        Xe
      );
      l.b = this, l.f |= 128, a(s);
    }, this.parent = /** @type {Effect} */
    Xe.b, this.transform_error = i ?? this.parent?.transform_error ?? ((s) => s), this.#i = Rs(() => {
      if (De) {
        const s = xs(
          /** @type {TemplateNode} */
          this.#r
        );
        if (bi(), s.startsWith(as)) {
          const u = JSON.parse(s.slice(as.length));
          this.#f(u);
        } else
          this.#v();
      } else
        this.#h();
    }, vd), De && (this.#e = Fe);
  }
  #v() {
    var t = De;
    try {
      this.#s = Ln(() => this.#a(this.#e));
    } catch (n) {
      t && un(!0), this.error(n);
    }
  }
  /**
   * @param {unknown} error The deserialized error from the server's hydration comment
   */
  #f(t) {
    const n = this.#t.failed, { reset: a, invoke_onerror: i } = this.#_(t);
    oa(i), n && (this.#l = Ln(() => {
      n(
        this.#e,
        () => t,
        () => a
      );
    }));
  }
  /**
   * Creates the `reset` function for a failed boundary, along with a function
   * that invokes `onerror` with it (if provided)
   * @param {unknown} error
   * @returns {{ reset: () => void, invoke_onerror: () => void }}
   */
  #_(t) {
    var n = !1, a = !1;
    const i = () => {
      if (!this.#c()) {
        if (n) {
          Yo();
          return;
        }
        n = !0, a && au(), this.#l !== null && ua(this.#l, () => {
          this.#l = null;
        }), this.#g(() => {
          this.#h();
        });
      }
    };
    return { reset: i, invoke_onerror: () => {
      if (!this.#c())
        try {
          a = !0, this.#t.onerror?.(t, i), a = !1;
        } catch (l) {
          wi(l, this.#i && this.#i.parent);
        }
    } };
  }
  #c() {
    return (this.#i.f & 33570816) !== 0;
  }
  #x() {
    this.#t.pending;
  }
  #h() {
    try {
      this.local_pending_count = 0, this.#s = Ln(() => {
        this.#a(this.#e);
      });
      const a = Es ? this.#t.pending : void 0;
      var t = nn.ensure(), n;
      a && this.is_ready(t);
    } catch (a) {
      this.error(a);
    }
  }
  /**
   * Defer an effect inside a pending boundary until the boundary resolves
   * @param {Effect} effect
   */
  defer_effect(t) {
    this.#d.push(t);
  }
  /**
   * @template T
   * @param {() => T} fn
   */
  #g(t) {
    var n = Xe, a = Ye, i = xr;
    Pn(this.#i), cn(this.#i), ui(this.#i.ctx);
    try {
      return nn.ensure(), t();
    } finally {
      Pn(n), cn(a), ui(i);
    }
  }
  /**
   * @param {Batch} batch
   */
  is_ready(t) {
    return t.is_boundary_ready(
      /** @type {Effect} */
      this.#s
    );
  }
  reveal() {
    this.is_pending = !1, this.#n && ua(this.#n, () => {
      this.#n = null;
    }), this.#u && (Vn(this.#e, this.#u), this.#u = null);
  }
  /**
   * @param {Effect[]} queue
   */
  queue_effects(t) {
    for (const n of this.#d)
      Tr(n, 2048), t.push(n);
    this.#d.length = 0;
  }
  /**
   * Update the source that powers `$effect.pending()` inside this boundary.
   * Do not call from inside the class
   * @param {1 | -1} d
   */
  update_effect_pending(t) {
  }
  /** @param {unknown} error */
  error(t) {
    throw t;
  }
  /**
   * @param {unknown} error
   */
  #E(t) {
  }
}
function m(e, t) {
  var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
  n !== /** @type {any} */
  (e[ns] ??= Qn(e)) && (e[ns] = n, Wu(e, `${n}`));
}
function mo(e, t) {
  return bo(e, t);
}
function _d(e, t) {
  t.intro = t.intro ?? !1;
  const n = t.target, a = De, i = Fe;
  try {
    for (var s = /* @__PURE__ */ Nr(n); s && (_n(s) !== ja || Qn(s) !== El); )
      s = /* @__PURE__ */ pn(s);
    if (!s)
      throw Bn;
    un(!0), Or(
      /** @type {Comment} */
      s
    );
    const l = bo(e, { ...t, anchor: s });
    return un(!1), /**  @type {Exports} */
    l;
  } catch (l) {
    if (l instanceof Error && l.message.split(`
`).some((u) => u.startsWith("https://svelte.dev/e/")))
      throw l;
    return l !== Bn && console.warn("Failed to hydrate: ", l), t.recover === !1 && eu(), oo(n), un(!1), mo(e, t);
  } finally {
    un(a), Or(i);
  }
}
function bo(e, t) {
  return hd(e, t);
}
function hd(e, { target: t, anchor: n, props: a = {}, events: i, context: s, intro: l = !0, transformError: u, renderer: f }) {
  var d = void 0, p = Au(() => {
    var E = n ?? /** @type {Text} */
    vn(
      /** @type {Node} */
      t,
      da()
    );
    new pd(
      /** @type {TemplateNode} */
      E,
      {
        pending: () => {
        }
      },
      (A) => {
        Ha({});
        var B = (
          /** @type {ComponentContext} */
          xr
        );
        if (s && (B.c = s), i && (a.$$events = i), De && rn(
          /** @type {TemplateNode} */
          A,
          null
        ), d = e(A, a) || ys(), De && (Xe.nodes.end = Fe, Fe === null || _n(Fe) !== ja || Qn(Fe) !== bs))
          throw mi(), Bn;
        qa();
      },
      u
    );
    var T = f ? null : ud(
      /** @type {EventTarget} */
      t
    );
    return () => {
      if (T?.(), E !== n) {
        var A = vo(
          /** @type {Node} */
          E
        );
        A && Ku(
          A,
          /** @type {ChildNode} */
          E
        );
      }
    };
  });
  return ps.set(d, p), d;
}
let ps = /* @__PURE__ */ new WeakMap();
function gd(e, t) {
  const n = ps.get(e);
  return n ? (ps.delete(e), n(t)) : Promise.resolve();
}
class md {
  /** @type {TemplateNode} */
  anchor;
  /** @type {Map<Batch, Key>} */
  #e = /* @__PURE__ */ new Map();
  /**
   * Map of keys to effects that are currently rendered in the DOM.
   * These effects are visible and actively part of the document tree.
   * Example:
   * ```
   * {#if condition}
   * 	foo
   * {:else}
   * 	bar
   * {/if}
   * ```
   * Can result in the entries `true->Effect` and `false->Effect`
   * @type {Map<Key, Effect>}
   */
  #r = /* @__PURE__ */ new Map();
  /**
   * Similar to #onscreen with respect to the keys, but contains branches that are not yet
   * in the DOM, because their insertion is deferred.
   * @type {Map<Key, Branch>}
   */
  #t = /* @__PURE__ */ new Map();
  /**
   * Keys of effects that are currently outroing
   * @type {Set<Key>}
   */
  #a = /* @__PURE__ */ new Set();
  /**
   * Whether to pause (i.e. outro) on change, or destroy immediately.
   * This is necessary for `<svelte:element>`
   */
  #i = !0;
  /**
   * The renderer that was active when this BranchManager was created.
   * Needed so that #commit can push the correct renderer when doing DOM operations
   * outside of an effect context (e.g. as a batch commit callback).
   * @type {Renderer | null}
   */
  #s = null;
  /**
   * @param {TemplateNode} anchor
   * @param {boolean} transition
   */
  constructor(t, n = !0) {
    this.anchor = t, this.#i = n, this.#s = Il;
  }
  /**
   * @param {Batch} batch
   */
  #n = (t) => {
    if (this.#e.has(t)) {
      var n = (
        /** @type {Key} */
        this.#e.get(t)
      ), a = this.#r.get(n);
      if (a)
        _i(a), this.#a.delete(n);
      else {
        var i = this.#t.get(n);
        i && (_i(i.effect), this.#r.set(n, i.effect), this.#t.delete(n), Ls(
          /** @type {ChildNode} */
          zs(i.fragment)
        ), Vn(this.anchor, i.fragment), a = i.effect, a.f &= -33554433);
      }
      this.#l(t);
      for (const [s, l] of this.#r) {
        if (s === n || this.#a.has(s)) continue;
        const u = () => {
          if (Array.from(this.#e.values()).includes(s)) {
            var d = Ya();
            Ul(l, d), vn(d, da()), this.#t.set(s, { effect: l, fragment: d });
          } else
            Hr(l);
          this.#a.delete(s), this.#r.delete(s);
        };
        this.#i || !a ? (this.#a.add(s), ua(l, u, !1)) : u();
      }
    }
  };
  /**
   * @param {Batch} batch
   */
  #l = (t) => {
    for (const a of this.#e.keys())
      (a === t || !a.linked) && this.#e.delete(a);
    const n = Array.from(this.#e.values());
    for (const [a, i] of this.#t)
      n.includes(a) || (Hr(i.effect), this.#t.delete(a));
  };
  /**
   *
   * @param {any} key
   * @param {null | ((target: TemplateNode) => void)} fn
   */
  ensure(t, n) {
    var a = (
      /** @type {Batch} */
      pt
    ), i = uo();
    if (n && !this.#r.has(t) && !this.#t.has(t))
      if (i) {
        var s = Ya(), l = da();
        vn(s, l);
        var u = Ln(() => n(l));
        u.f |= 33554432, a.unskip_new_effect(u), this.#t.set(t, { effect: u, fragment: s });
      } else
        this.#r.set(
          t,
          Ln(() => n(this.anchor))
        );
    if (this.#e.set(a, t), i) {
      for (const [d, p] of this.#r)
        d === t ? a.unskip_effect(p) : a.skip_effect(p);
      for (const [d, p] of this.#t)
        d === t ? a.unskip_effect(p.effect) : a.skip_effect(p.effect);
      a.oncommit(this.#n), a.ondiscard(this.#l);
    } else if (De && (this.anchor = Fe), this.#n(a), a !== null && a.has_skipped_branches) {
      var f = this.#r.get(t);
      f !== void 0 && a.unskip_effect(f);
    }
  }
}
function xo(e) {
  xr === null && Ko(), en(() => {
    const t = Za(e);
    if (typeof t == "function") return (
      /** @type {() => void} */
      t
    );
  });
}
function C(e, t, n = !1) {
  var a;
  De && (a = Fe, bi());
  var i = new md(e), s = n ? 65536 : 0;
  function l(u, f) {
    if (De) {
      var d = xs(
        /** @type {TemplateNode} */
        a
      );
      if (u !== parseInt(d.substring(1))) {
        var p = is();
        Or(p), i.anchor = p, un(!1), i.ensure(u, f), un(!0);
        return;
      }
    }
    i.ensure(u, f);
  }
  Rs(() => {
    var u = !1;
    t((f, d = 0) => {
      u = !0, l(d, f);
    }), u || l(-1, null);
  }, s);
}
const el = [...` 	
\r\f \v\uFEFF`];
function bd(e, t, n) {
  var a = e == null ? "" : "" + e;
  if (t && (a = a ? a + " " + t : t), n) {
    for (var i of Object.keys(n))
      if (n[i])
        a = a ? a + " " + i : i;
      else if (a.length)
        for (var s = i.length, l = 0; (l = a.indexOf(i, l)) >= 0; ) {
          var u = l + s;
          (l === 0 || el.includes(a[l - 1])) && (u === a.length || el.includes(a[u])) ? a = (l === 0 ? "" : a.substring(0, l)) + a.substring(u + 1) : l = u;
        }
  }
  return a === "" ? null : a;
}
function tl(e, t = !1) {
  var n = t ? " !important;" : ";", a = "";
  for (var i of Object.keys(e)) {
    var s = e[i];
    s != null && s !== "" && (a += " " + i + ": " + s + n);
  }
  return a;
}
function xd(e, t) {
  if (t) {
    var n = "", a, i;
    return Array.isArray(t) ? (a = t[0], i = t[1]) : a = t, a && (n += tl(a)), i && (n += tl(i, !0)), n = n.trim(), n === "" ? null : n;
  }
  return String(e);
}
function vt(e, t) {
  return t;
}
function Ed(e, t, n) {
  for (var a = [], i = t.length, s, l = 0; l < i; l++) {
    let p = t[l];
    ua(
      p,
      () => {
        if (s) {
          if (s.pending.delete(p), s.done.add(p), s.pending.size === 0) {
            var E = (
              /** @type {Set<EachOutroGroup>} */
              e.outrogroups
            );
            _s(e, xi(s.done)), E.delete(s), E.size === 0 && (e.outrogroups = null);
          }
        } else
          a.push(p);
      },
      !1
    );
  }
  if (a.length === i) {
    var u = n !== null && e.pending.size === 0;
    if (u) {
      var f = (
        /** @type {Element} */
        n
      ), d = (
        /** @type {Element} */
        vo(f)
      );
      oo(d), vn(d, f), e.items.clear();
    }
    _s(e, t, !u);
  } else {
    s = {
      pending: new Set(t),
      done: new Set(a)
    };
    for (const p of a)
      s.pending.delete(p);
    (e.outrogroups ??= /* @__PURE__ */ new Set()).add(s);
  }
}
function Eo(e) {
  var t = /* @__PURE__ */ new Set();
  for (const n of e.pending.values())
    for (const a of n)
      t.add(
        /** @type {EachItem} */
        e.items.get(a).e
      );
  return t;
}
function _s(e, t, n = !0) {
  for (var a = e.pending.size > 0 ? Eo(e) : void 0, i = 0; i < t.length; i++) {
    var s = t[i];
    if (a?.has(s)) {
      s.f |= 33554432;
      const l = Ya();
      Ul(s, l), s !== e.effect.last && (Qr(e, s.prev, s.next), Qr(e, e.effect.last, s), Qr(e, s, null));
    } else
      Hr(t[i], n);
  }
}
function wd(e, t) {
  if (e.outrogroups !== null) {
    for (const n of e.outrogroups)
      if (n.pending.has(t) || n.done.has(t)) return !0;
  }
  return !1;
}
var rl = /* @__PURE__ */ new WeakMap(), nl = {};
function al() {
  var e = rl.get(nl);
  if (e) return e;
  var t = da();
  return rl.set(nl, t), t;
}
function Ve(e, t, n, a, i, s = null) {
  var l = e, u = /* @__PURE__ */ new Map(), f = (t & bl) !== 0;
  if (f) {
    var d = (
      /** @type {Element} */
      e
    );
    l = De ? Or(/* @__PURE__ */ Nr(d)) : (
      /** @type {Text} */
      vn(d, da())
    );
  }
  De && bi();
  var p = null, E = /* @__PURE__ */ cu(() => {
    var V = n();
    return (
      /** @type {V[]} */
      Ga(V) ? V : V == null ? [] : xi(V)
    );
  }), T = /* @__PURE__ */ new Map(), A = !0;
  function B(V) {
    if ((F.effect.f & 16384) === 0) {
      F.pending.delete(V);
      var L = r(E);
      F.fallback = p, yd(F, L, l, t, a), p !== null && (L.length === 0 ? (p.f & 33554432) === 0 ? _i(p) : (p.f ^= 33554432, Da(p, null, l)) : ua(p, () => {
        p = null;
      })), D();
    }
  }
  function U(V) {
    F.pending.delete(V), (F.effect.f & 16384) === 0 && D();
  }
  function D() {
    for (var V, L = F.effect.last; L !== null; ) {
      var Ce = L.prev;
      if ((L.f & 32) !== 0 && L !== p) {
        if ((L.f & 33554432) === 0) break;
        V ??= Eo(F), !V.has(L) && !wd(F, L) && Hr(L);
      }
      L = Ce;
    }
  }
  var ue = Rs(() => {
    var V = (
      /** @type {V[]} */
      r(E)
    ), L = V.length;
    let Ce = !1;
    if (De) {
      var Tt = xs(l) === wl;
      Tt !== (L === 0) && (l = is(), Or(l), un(!1), Ce = !0);
    }
    for (var Me = /* @__PURE__ */ new Set(), ge = (
      /** @type {Batch} */
      pt
    ), tt = uo(), ke = 0; ke < L; ke += 1) {
      De && _n(Fe) === ja && Qn(Fe) === bs && (l = /** @type {Comment} */
      Fe, Ce = !0, un(!1));
      var qe = V[ke], Rt = a(qe, ke), Ct = A ? null : u.get(Rt);
      Ct ? (Ct.v && ci(Ct.v, qe), Ct.i && ci(Ct.i, ke), tt && ge.unskip_effect(Ct.e)) : (Ct = kd(
        u,
        A ? l : al(),
        qe,
        Rt,
        ke,
        i,
        t,
        n
      ), A || (Ct.e.f |= 33554432, tt && ge.unskip_new_effect(Ct.e)), u.set(Rt, Ct)), Me.add(Rt);
    }
    if (L === 0 && s && !p && (A ? p = Ln(() => s(l)) : (p = Ln(() => s(al())), p.f |= 33554432, tt && ge.unskip_new_effect(p))), tt && p !== null && (L === 0 ? ge.unskip_effect(p) : ge.skip_effect(p)), L > Me.size && Wo(), De && L > 0 && Or(is()), !A) {
      if (T.set(ge, Me), tt) {
        for (const [Wt, fr] of u)
          Me.has(Wt) || ge.skip_effect(fr.e);
        ge.oncommit(B), ge.ondiscard(U);
      } else if (B(ge), ge !== null && ge.has_skipped_branches) {
        for (const Wt of Me) {
          var Kt = u.get(Wt);
          Kt !== void 0 && ge.unskip_effect(Kt.e);
        }
        L === 0 && p !== null && ge.unskip_effect(p);
      }
    }
    Ce && un(!0), r(E);
  }), F = { effect: ue, flags: t, items: u, pending: T, outrogroups: null, fallback: p };
  A = !1, De && (l = Fe);
}
function Ra(e) {
  for (; e !== null && (e.f & 32) === 0; )
    e = e.next;
  return e;
}
function yd(e, t, n, a, i) {
  var s = (a & zo) !== 0, l = t.length, u = e.items, f = Ra(e.effect.first), d, p = null, E, T = [], A = [], B, U, D, ue;
  if (s)
    for (ue = 0; ue < l; ue += 1)
      B = t[ue], U = i(B, ue), D = /** @type {EachItem} */
      u.get(U).e, (D.f & 33554432) === 0 && (D.nodes?.a?.measure(), (E ??= /* @__PURE__ */ new Set()).add(D));
  for (ue = 0; ue < l; ue += 1) {
    if (B = t[ue], U = i(B, ue), D = /** @type {EachItem} */
    u.get(U).e, e.outrogroups !== null)
      for (const qe of e.outrogroups)
        qe.pending.delete(D), qe.done.delete(D);
    if ((D.f & 8192) !== 0 && (_i(D), s && (D.nodes?.a?.unfix(), (E ??= /* @__PURE__ */ new Set()).delete(D))), (D.f & 33554432) !== 0)
      if (D.f ^= 33554432, D === f)
        Da(D, null, n);
      else {
        var F = p ? p.next : f;
        D === e.effect.last && (e.effect.last = D.prev), D.prev && (D.prev.next = D.next), D.next && (D.next.prev = D.prev), Qr(e, p, D), Qr(e, D, F), Da(D, F, n), p = D, T = [], A = [], f = Ra(p.next);
        continue;
      }
    if (D !== f) {
      if (d !== void 0 && d.has(D)) {
        if (T.length < A.length) {
          var V = A[0], L;
          p = V.prev;
          var Ce = T[0], Tt = T[T.length - 1];
          for (L = 0; L < T.length; L += 1)
            Da(T[L], V, n);
          for (L = 0; L < A.length; L += 1)
            d.delete(A[L]);
          Qr(e, Ce.prev, Tt.next), Qr(e, p, Ce), Qr(e, Tt, V), f = V, p = Tt, ue -= 1, T = [], A = [];
        } else
          d.delete(D), Da(D, f, n), Qr(e, D.prev, D.next), Qr(e, D, p === null ? e.effect.first : p.next), Qr(e, p, D), p = D;
        continue;
      }
      for (T = [], A = []; f !== null && f !== D; )
        (d ??= /* @__PURE__ */ new Set()).add(f), A.push(f), f = Ra(f.next);
      if (f === null)
        continue;
    }
    (D.f & 33554432) === 0 && T.push(D), p = D, f = Ra(D.next);
  }
  if (e.outrogroups !== null) {
    for (const qe of e.outrogroups)
      qe.pending.size === 0 && (_s(e, xi(qe.done)), e.outrogroups?.delete(qe));
    e.outrogroups.size === 0 && (e.outrogroups = null);
  }
  if (f !== null || d !== void 0) {
    var Me = [];
    if (d !== void 0)
      for (D of d)
        (D.f & 8192) === 0 && Me.push(D);
    for (; f !== null; )
      (f.f & 8192) === 0 && f !== e.fallback && Me.push(f), f = Ra(f.next);
    var ge = Me.length;
    if (ge > 0) {
      var tt = (a & bl) !== 0 && l === 0 ? n : null;
      if (s) {
        for (ue = 0; ue < ge; ue += 1) {
          var ke = Me[ue].nodes?.a;
          ke?.measure(), ke?.capture_size();
        }
        for (ue = 0; ue < ge; ue += 1) Me[ue].nodes?.a?.set_position();
        for (ue = 0; ue < ge; ue += 1) Me[ue].nodes?.a?.set_transform();
      }
      Ed(e, Me, tt);
    }
  }
  s && oa(() => {
    if (E !== void 0)
      for (D of E)
        D.nodes?.a?.apply();
  });
}
function kd(e, t, n, a, i, s, l, u) {
  var f = (l & $o) !== 0 ? (l & Lo) === 0 ? /* @__PURE__ */ Ml(n, !1, !1) : fi(n) : null, d = (l & Mo) !== 0 ? fi(i) : null;
  return {
    v: f,
    i: d,
    e: Ln(() => (s(t, f ?? n, d ?? i, u), () => {
      e.delete(a);
    }))
  };
}
function Da(e, t, n) {
  if (e.nodes)
    for (var a = e.nodes.start, i = e.nodes.end, s = t && (t.f & 33554432) === 0 ? (
      /** @type {EffectNodes} */
      t.nodes.start
    ) : n; a !== null; ) {
      var l = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ pn(a)
      );
      if (Vn(s, a), a === i)
        return;
      a = l;
    }
}
function Qr(e, t, n) {
  t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
function Ca(e, t, n) {
  Ts(() => {
    var a = Za(() => t(e, n?.()) || {});
    if (n && a?.update) {
      var i = !1, s = (
        /** @type {any} */
        {}
      );
      Wa(() => {
        var l = n();
        Yu(l), i && Fl(s, l) && (s = l, a.update(l));
      }), i = !0;
    }
    if (a?.destroy)
      return () => (
        /** @type {Function} */
        a.destroy()
      );
  });
}
function Yr(e, t, n, a, i, s) {
  var l = (
    /** @type {any} */
    e[ts]
  );
  if (De || l !== n || l === void 0 || // for edge case of `class={undefined}`
  // custom renderers only deal in attributes, so rather than toggling individual classes
  // (which would mean editing the `class` attribute), always set the whole thing
  ws) {
    var u = bd(n, a, s);
    (!De || u !== Ci(e, "class")) && (u == null ? Ai(e, "class") : e.className = u), e[ts] = n;
  } else if (s && i !== s)
    for (var f in s) {
      var d = !!s[f];
      (i == null || d !== !!i[f]) && td(
        /** @type {HTMLElement} */
        e,
        f,
        d
      );
    }
  return s;
}
function ji(e, t = {}, n, a) {
  for (var i in n) {
    var s = n[i];
    t[i] !== s && (n[i] == null ? Qu(
      /** @type {HTMLElement} */
      e,
      i
    ) : Xu(
      /** @type {HTMLElement} */
      e,
      i,
      s,
      a
    ));
  }
}
function il(e, t, n, a) {
  var i = (
    /** @type {any} */
    e[rs]
  );
  if (De || i !== t || ws) {
    var s = xd(t, a);
    (!De || s !== Ci(e, "style")) && (s == null ? Ai(e, "style") : ed(
      /** @type {HTMLElement} */
      e,
      s
    )), e[rs] = t;
  } else a && (Array.isArray(a) ? (ji(e, n?.[0], a[0]), ji(e, n?.[1], a[1], "important")) : ji(e, n, a));
  return a;
}
function Td(e, t) {
  t ? fs(e, "selected") || co(e, "selected", "") : Ai(e, "selected");
}
function Rd(e, t) {
  var n = e.__defaultValue, a = e.multiple, i = a ? n ?? [] : null;
  if (!(a && !Ga(i))) {
    e.selectedIndex;
    for (var s of e.options) {
      var l = la(s);
      Td(
        s,
        a ? (
          /** @type {any[]} */
          i.includes(l)
        ) : $s(l, n)
      );
    }
  }
}
function wo(e, t, n = !1) {
  if (e.multiple) {
    if (t == null)
      return;
    if (!Ga(t))
      return Vo();
    for (var a of e.options)
      a.selected = t.includes(la(a));
    return;
  }
  for (a of e.options) {
    var i = la(a);
    if ($s(i, t)) {
      a.selected = !0;
      return;
    }
  }
  (!n || t !== void 0) && (e.selectedIndex = -1);
}
function En(e) {
  var t = new MutationObserver((n) => {
    n.every(Cd) || ("__defaultValue" in e && Rd(e), "__value" in e && wo(e, e.__value));
  });
  t.observe(e, {
    // Listen to option element changes
    childList: !0,
    subtree: !0,
    // because of <optgroup>
    // Listen to option element value attribute changes
    // (doesn't get notified of select value changes,
    // because that property is not reflected as an attribute)
    attributes: !0,
    attributeFilter: ["value"]
  }), ks(() => {
    t.disconnect();
  });
}
function wn(e, t, n = t) {
  var a = /* @__PURE__ */ new WeakSet(), i = !0;
  Ss(e, "change", (s) => {
    var l = s ? "[selected]" : ":checked", u;
    if (e.multiple)
      u = [].map.call(e.querySelectorAll(l), la);
    else {
      var f = e.querySelector(l) ?? // will fall back to first non-disabled option if no option is selected
      e.querySelector("option:not([disabled])");
      u = f && la(f);
    }
    n(u), e.__value = u, pt !== null && a.add(pt);
  }), Ts(() => {
    var s = t();
    if (!(e === document.activeElement && a.has(
      /** @type {Batch} */
      dr
    ))) {
      if (wo(e, s, i), i && s === void 0) {
        var l = e.querySelector(":checked");
        l !== null && (s = la(l), n(s));
      }
      e.__value = s, i = !1;
    }
  });
}
function la(e) {
  return "__value" in e ? e.__value : e.value;
}
function Cd(e) {
  if (
    /** @type {Element} */
    e.target.closest("selectedcontent") !== null
  )
    return !0;
  if (e.type === "childList") {
    var t = [...e.addedNodes, ...e.removedNodes];
    return t.length > 0 && t.every((n) => n.nodeName === "SELECTEDCONTENT");
  }
  return !1;
}
const Ad = /* @__PURE__ */ Symbol("is custom element"), Sd = /* @__PURE__ */ Symbol("is html"), Dd = Io ? "link" : "LINK";
function ur(e) {
  if (De) {
    var t = !1, n = () => {
      if (!t) {
        if (t = !0, fs(e, "value")) {
          var a = e.value;
          ee(e, "value", null), e.value = a;
        }
        if (fs(e, "checked")) {
          var i = e.checked;
          ee(e, "checked", null), e.checked = i;
        }
      }
    };
    e[Na] = n, oa(n), jl();
  }
}
function ee(e, t, n, a) {
  var i = Nd(e);
  if (!(De && (i[t] = Ci(e, t), t === "src" || t === "srcset" || t === "href" && Ms(e) === Dd))) {
    var s = i[t];
    s !== (i[t] = n) && (n == null ? Ai(e, t) : typeof n != "string" && Fd(e).has(t) ? e[t] = n : De && (typeof n == "number" || typeof n == "boolean") && s === String(n) || co(e, t, n));
  }
}
function Nd(e) {
  return (
    /** @type {Record<string | symbol, unknown>} **/
    /** @type {any} */
    e[ml] ??= {
      [Ad]: Ms(e).includes("-"),
      [Sd]: e.namespaceURI === Bo
    }
  );
}
var sl = /* @__PURE__ */ new Map();
function Fd(e) {
  var t = Ci(e, "is"), n = t || Ms(e), a = sl.get(n);
  if (a) return a;
  a = /* @__PURE__ */ new Set(), (!customElements || !(t || n.includes("-")) || customElements.get(t || n.toLowerCase())) && sl.set(n, a);
  for (var i, s = e, l = Element.prototype; l !== s; ) {
    i = kl(s);
    for (var u in i)
      i[u].set && // better safe than sorry, we don't want spread attributes to mess with HTML content
      u !== "innerHTML" && u !== "textContent" && u !== "innerText" && a.add(u);
    s = Ei(s);
  }
  return a;
}
function Dr(e, t, n = t) {
  var a = /* @__PURE__ */ new WeakSet();
  Ss(e, "input", async (i) => {
    var s = i ? e.defaultValue : e.value;
    if (s = Hi(e) ? qi(s) : s, n(s), pt !== null && a.add(pt), await Pu(), s !== (s = t())) {
      var l = e.selectionStart, u = e.selectionEnd, f = e.value.length;
      if (e.value = s ?? "", u !== null) {
        var d = e.value.length;
        l === u && u === f && d > f ? (e.selectionStart = d, e.selectionEnd = d) : (e.selectionStart = l, e.selectionEnd = Math.min(u, d));
      }
    }
  }), // If we are hydrating and the value has since changed,
  // then use the updated value from the input instead.
  (De && e.defaultValue !== e.value || // If defaultValue is set, then value == defaultValue
  // TODO Svelte 6: remove input.value check and set to empty string?
  Za(t) == null && e.value) && (n(Hi(e) ? qi(e.value) : e.value), pt !== null && a.add(pt)), Wa(() => {
    var i = t();
    e === document.activeElement && a.has(
      /** @type {Batch} */
      dr
    ) || Hi(e) && i === qi(e.value) || e.type === "date" && !i && !e.value || i !== e.value && (e.value = i ?? "");
  });
}
const Gi = /* @__PURE__ */ new Set();
function hs(e, t, n, a, i = a) {
  var s = n.getAttribute("type") === "checkbox", l = e;
  let u = !1;
  if (t !== null)
    for (var f of t)
      l = l[f] ??= [];
  l.push(n), Ss(
    n,
    "change",
    () => {
      var d = n.__value;
      s && (d = ll(l, d, n.checked)), i(d);
    },
    // TODO better default value handling
    () => i(s ? [] : null)
  ), Wa(() => {
    var d = a();
    if (De && n.defaultChecked !== n.checked) {
      u = !0;
      return;
    }
    s ? (d = d || [], n.checked = d.includes(n.__value)) : n.checked = $s(n.__value, d);
  }), ks(() => {
    var d = l.indexOf(n);
    d !== -1 && l.splice(d, 1);
  }), Gi.has(l) || (Gi.add(l), oa(() => {
    l.sort((d, p) => d.compareDocumentPosition(p) === 4 ? -1 : 1), Gi.delete(l);
  })), oa(() => {
    if (u) {
      var d;
      if (s)
        d = ll(l, d, n.checked);
      else {
        var p = l.find((E) => E.checked);
        d = p?.__value;
      }
      i(d);
    }
  });
}
function ll(e, t, n) {
  for (var a = /* @__PURE__ */ new Set(), i = 0; i < e.length; i += 1)
    e[i].checked && a.add(e[i].__value);
  return n || a.delete(t), Array.from(a);
}
function Hi(e) {
  var t = e.type;
  return t === "number" || t === "range";
}
function qi(e) {
  return e === "" ? null : +e;
}
function Ki(e, t) {
  return e === t || e?.[Mn] === t;
}
function Bs(e = ys(), t, n, a) {
  var i = (
    /** @type {ComponentContext} */
    xr.r
  ), s = (
    /** @type {Effect} */
    Xe
  );
  return Ts(() => {
    var l, u;
    return Wa(() => {
      l = u, u = [], Za(() => {
        Ki(n(...u), e) || (t(e, ...u), l && Ki(n(...l), e) && t(null, ...l));
      });
    }), () => {
      let f = s;
      for (; f !== i && f.parent !== null && f.parent.f & 33554432; )
        f = f.parent;
      const d = () => {
        u && Ki(n(...u), e) && t(null, ...u);
      }, p = f.teardown;
      f.teardown = () => {
        d(), p?.();
      };
    };
  }), e;
}
function kt(e, t, n, a) {
  var i = (
    /** @type {V} */
    a
  ), s = !0, l = () => (s && (s = !1, i = /** @type {V} */
  a), i), u;
  u = /** @type {V} */
  e[t], u === void 0 && a !== void 0 && (u = l());
  var f;
  f = () => {
    var E = (
      /** @type {V} */
      e[t]
    );
    return E === void 0 ? l() : (s = !0, E);
  };
  var d = /* @__PURE__ */ yi(f), p = (
    /** @type {Effect} */
    Xe
  );
  return (
    /** @type {() => V} */
    (function(E, T) {
      if (arguments.length > 0) {
        const A = T ? r(d) : E;
        return v(d, A), i !== void 0 && (i = A), E;
      }
      return (p.f & 16384) !== 0 ? d.v : r(d);
    })
  );
}
function Od(e) {
  return new Id(e);
}
class Id {
  /** @type {any} */
  #e;
  /** @type {Record<string, any>} */
  #r;
  /**
   * @param {ComponentConstructorOptions & {
   *  component: any;
   * }} options
   */
  constructor(t) {
    var n = /* @__PURE__ */ new Map(), a = (l, u) => {
      var f = /* @__PURE__ */ Ml(u, !1, !1);
      return n.set(l, f), f;
    };
    const i = new Proxy(
      { ...t.props || {}, $$events: {} },
      {
        get(l, u) {
          return r(n.get(u) ?? a(u, Reflect.get(l, u)));
        },
        has(l, u) {
          return u === Oo ? !0 : (r(n.get(u) ?? a(u, Reflect.get(l, u))), Reflect.has(l, u));
        },
        set(l, u, f) {
          return v(n.get(u) ?? a(u, f), f), Reflect.set(l, u, f);
        }
      }
    ), s = {
      target: t.target,
      anchor: t.anchor,
      props: i,
      context: t.context,
      intro: t.intro ?? !1,
      recover: t.recover,
      transformError: t.transformError
    };
    this.#r = t.hydrate ? _d(t.component, s) : mo(t.component, s), (!t?.props?.$$host || t.sync === !1) && Et(), this.#e = i.$$events;
    for (const l of Object.keys(this.#r))
      l === "$set" || l === "$destroy" || l === "$on" || Ma(this, l, {
        get() {
          return this.#r[l];
        },
        /** @param {any} value */
        set(u) {
          this.#r[l] = u;
        },
        enumerable: !0
      });
    this.#r.$set = /** @param {Record<string, any>} next */
    (l) => {
      Object.assign(i, l);
    }, this.#r.$destroy = () => {
      gd(this.#r);
    };
  }
  /** @param {Record<string, any>} props */
  $set(t) {
    this.#r.$set(t);
  }
  /**
   * @param {string} event
   * @param {(...args: any[]) => any} callback
   * @returns {any}
   */
  $on(t, n) {
    this.#e[t] = this.#e[t] || [];
    const a = (...i) => n.call(this, ...i);
    return this.#e[t].push(a), () => {
      this.#e[t] = this.#e[t].filter(
        /** @param {any} fn */
        (i) => i !== a
      );
    };
  }
  $destroy() {
    this.#r.$destroy();
  }
}
let yo;
typeof HTMLElement == "function" && (yo = class extends HTMLElement {
  /** The Svelte component constructor */
  $$ctor;
  /** Slots */
  $$s;
  /** @type {any} The Svelte component instance */
  $$c;
  /** Whether or not the custom element is connected */
  $$cn = !1;
  /** @type {Record<string, any>} Component props data */
  $$d = {};
  /** `true` if currently in the process of reflecting component props back to attributes */
  $$r = !1;
  /** @type {Record<string, CustomElementPropDefinition>} Props definition (name, reflected, type etc) */
  $$p_d = {};
  /** @type {Record<string, EventListenerOrEventListenerObject[]>} Event listeners */
  $$l = {};
  /** @type {Map<EventListenerOrEventListenerObject, Function>} Event listener unsubscribe functions */
  $$l_u = /* @__PURE__ */ new Map();
  /** @type {any} The managed render effect for reflecting attributes */
  $$me;
  /** @type {ShadowRoot | null} The ShadowRoot of the custom element */
  $$shadowRoot = null;
  /**
   * @param {*} $$componentCtor
   * @param {*} $$slots
   * @param {ShadowRootInit | undefined} shadow_root_init
   */
  constructor(e, t, n) {
    super(), this.$$ctor = e, this.$$s = t, n && (this.$$shadowRoot = this.attachShadow(n));
  }
  /**
   * @param {string} type
   * @param {EventListenerOrEventListenerObject} listener
   * @param {boolean | AddEventListenerOptions} [options]
   */
  addEventListener(e, t, n) {
    if (this.$$l[e] = this.$$l[e] || [], this.$$l[e].push(t), this.$$c) {
      const a = this.$$c.$on(e, t);
      this.$$l_u.set(t, a);
    }
    super.addEventListener(e, t, n);
  }
  /**
   * @param {string} type
   * @param {EventListenerOrEventListenerObject} listener
   * @param {boolean | AddEventListenerOptions} [options]
   */
  removeEventListener(e, t, n) {
    if (super.removeEventListener(e, t, n), this.$$c) {
      const a = this.$$l_u.get(t);
      a && (a(), this.$$l_u.delete(t));
    }
  }
  async connectedCallback() {
    if (this.$$cn = !0, !this.$$c) {
      let t = function(i) {
        return (s) => {
          const l = fo("slot");
          i !== "default" && (l.name = i), c(s, l);
        };
      };
      var e = t;
      if (await Promise.resolve(), !this.$$cn || this.$$c)
        return;
      const n = {}, a = $d(this);
      for (const i of this.$$s)
        i in a && (i === "default" && !this.$$d.children ? (this.$$d.children = t(i), n.default = !0) : n[i] = t(i));
      for (const i of this.attributes) {
        const s = this.$$g_p(i.name);
        s in this.$$d || (this.$$d[s] = ii(s, i.value, this.$$p_d, "toProp"));
      }
      for (const i in this.$$p_d)
        !(i in this.$$d) && this[i] !== void 0 && (this.$$d[i] = this[i], delete this[i]);
      this.$$c = Od({
        component: this.$$ctor,
        target: this.$$shadowRoot || this,
        props: {
          ...this.$$d,
          $$slots: n,
          $$host: this
        }
      }), this.$$me = Cu(() => {
        Wa(() => {
          this.$$r = !0;
          for (const i of oi(this.$$c)) {
            if (!this.$$p_d[i]?.reflect) continue;
            this.$$d[i] = this.$$c[i];
            const s = ii(
              i,
              this.$$d[i],
              this.$$p_d,
              "toAttribute"
            );
            s == null ? this.removeAttribute(this.$$p_d[i].attribute || i) : this.setAttribute(this.$$p_d[i].attribute || i, s);
          }
          this.$$r = !1;
        });
      });
      for (const i in this.$$l)
        for (const s of this.$$l[i]) {
          const l = this.$$c.$on(i, s);
          this.$$l_u.set(s, l);
        }
      this.$$l = {};
    }
  }
  // We don't need this when working within Svelte code, but for compatibility of people using this outside of Svelte
  // and setting attributes through setAttribute etc, this is helpful
  /**
   * @param {string} attr
   * @param {string} _oldValue
   * @param {string} newValue
   */
  attributeChangedCallback(e, t, n) {
    this.$$r || (e = this.$$g_p(e), this.$$d[e] = ii(e, n, this.$$p_d, "toProp"), this.$$c?.$set({ [e]: this.$$d[e] }));
  }
  disconnectedCallback() {
    this.$$cn = !1, Promise.resolve().then(() => {
      !this.$$cn && this.$$c && (this.$$c.$destroy(), this.$$me(), this.$$c = void 0);
    });
  }
  /**
   * @param {string} attribute_name
   */
  $$g_p(e) {
    return oi(this.$$p_d).find(
      (t) => this.$$p_d[t].attribute === e || !this.$$p_d[t].attribute && t.toLowerCase() === e
    ) || e;
  }
});
function ii(e, t, n, a) {
  const i = n[e]?.type;
  if (t = i === "Boolean" && typeof t != "boolean" ? t != null : t, !a || !n[e])
    return t;
  if (a === "toAttribute")
    switch (i) {
      case "Object":
      case "Array":
        return t == null ? null : JSON.stringify(t);
      case "Boolean":
        return t ? "" : null;
      case "Number":
        return t ?? null;
      default:
        return t;
    }
  else
    switch (i) {
      case "Object":
      case "Array":
        return t && JSON.parse(t);
      case "Boolean":
        return t;
      // conversion already handled above
      case "Number":
        return t != null ? +t : t;
      default:
        return t;
    }
}
function $d(e) {
  const t = {};
  return e.childNodes.forEach((n) => {
    t[
      /** @type {Element} node */
      n.slot || "default"
    ] = !0;
  }), t;
}
function Di(e, t, n, a, i, s) {
  let l = class extends yo {
    constructor() {
      super(e, n, i), this.$$p_d = t;
    }
    static get observedAttributes() {
      return oi(t).map(
        (u) => (t[u].attribute || u).toLowerCase()
      );
    }
  };
  return oi(t).forEach((u) => {
    Ma(l.prototype, u, {
      get() {
        return this.$$c && u in this.$$c ? this.$$c[u] : this.$$d[u];
      },
      set(f) {
        f = ii(u, f, t), this.$$d[u] = f;
        var d = this.$$c;
        if (d) {
          var p = In(d, u)?.get;
          p ? d[u] = f : d.$set({ [u]: f });
        }
      }
    });
  }), a.forEach((u) => {
    Ma(l.prototype, u, {
      get() {
        return this.$$c?.[u];
      }
    });
  }), s && (l = s(l)), e.element = /** @type {any} */
  l, l;
}
class yn extends Error {
  status;
  retryAfterMs;
  constructor(t, n, a) {
    super(n), this.status = t, this.retryAfterMs = a;
  }
}
const Md = "nexos-unauthorized";
function zd(e, t = Date.now()) {
  if (!e) return;
  const n = e.trim();
  if (/^\d+$/.test(n)) return Number(n) * 1e3;
  const a = Date.parse(n);
  return Number.isNaN(a) ? void 0 : Math.max(0, a - t);
}
function Ld(e) {
  return e ? e.charAt(0).toUpperCase() + e.slice(1) + (/[.!?]$/.test(e) ? "" : ".") : "";
}
const Bd = /^\/api\/v1\/plugins\/[a-z0-9][a-z0-9-]{0,31}$/;
async function ln(e, t, n) {
  if (!Bd.test(e) || !t.startsWith("/"))
    throw new yn(0, "Die Adresse der Schnittstelle ist ungültig.");
  let a;
  try {
    a = await fetch(e + t, { method: "GET", credentials: "same-origin", signal: n });
  } catch (s) {
    throw n?.aborted ? s : new yn(0, "Keine Verbindung zum Server.");
  }
  let i = null;
  try {
    i = await a.json();
  } catch {
  }
  if (!a.ok) {
    const s = a.status === 401 ? "Die Sitzung ist abgelaufen. Bitte neu anmelden." : a.status === 429 ? "Zu viele Anfragen. Die Werte werden gleich erneut geladen." : typeof i?.error == "string" && i.error ? i.error : `Fehler ${a.status}`, l = a.status === 429 ? zd(a.headers.get("Retry-After")) : void 0;
    throw new yn(a.status, Ld(s), l);
  }
  return i;
}
const ko = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
function on(e) {
  if (e == null || !Number.isFinite(e) || e < 0) return "–";
  const t = ["B", "KiB", "MiB", "GiB", "TiB"];
  let n = e, a = 0;
  for (; n >= 1024 && a < t.length - 1; )
    n /= 1024, a++;
  return `${a === 0 ? String(Math.round(n)) : ko.format(n)} ${t[a]}`;
}
function si(e) {
  return e == null || !Number.isFinite(e) ? "–" : `${ko.format(e)} %`;
}
function li(e) {
  if (!e) return "–";
  const t = new Date(e);
  return Number.isNaN(t.getTime()) ? "–" : t.toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "short" });
}
function To(e) {
  switch (e) {
    case "running":
      return { label: "Läuft", tone: "ok" };
    case "paused":
      return { label: "Pausiert", tone: "warn" };
    case "restarting":
      return { label: "Startet neu", tone: "warn" };
    case "removing":
      return { label: "Wird entfernt", tone: "warn" };
    case "created":
      return { label: "Erstellt", tone: "muted" };
    case "exited":
      return { label: "Beendet", tone: "muted" };
    case "dead":
      return { label: "Defekt", tone: "bad" };
    default:
      return { label: e || "Unbekannt", tone: "muted" };
  }
}
function Ro(e) {
  return e.publicPort ? `${e.ip ? e.ip + ":" : ""}${e.publicPort} → ${e.privatePort}/${e.type}` : `${e.privatePort}/${e.type}`;
}
const Pd = "***";
function Vd(e) {
  const t = e.indexOf("="), n = t < 0 ? e : e.slice(0, t), a = t < 0 ? "" : e.slice(t + 1);
  return { name: n, value: a, secret: a === Pd };
}
function ol(e) {
  return e == null || !Number.isFinite(e) ? 0 : Math.max(0, Math.min(100, e));
}
function Yd(e) {
  const t = e.split("@")[0].split("/").pop()?.split(":")[0] || "";
  return ["nginx", "httpd", "caddy", "traefik"].includes(t) ? "web" : ["redis", "postgres", "mysql", "mariadb", "mongo"].includes(t) ? "database" : ["jellyfin", "plex", "emby"].includes(t) ? "media" : "box";
}
function Ud(e, t, n) {
  const a = (e ?? []).filter((f) => f.type === "tcp" && f.publicPort && Number.isInteger(f.publicPort) && f.publicPort > 0 && f.publicPort <= 65535), i = /^(https?):([1-9][0-9]{0,4})$/.exec(t || "");
  if (t && !i) return;
  const s = i ? a.find((f) => f.publicPort === Number(i[2])) : [443, 80, 8443, 8080, 3e3, 8096].map((f) => a.find((d) => d.privatePort === f)).find(Boolean);
  if (!s) return;
  const l = i?.[1] ?? ([443, 8443].includes(s.privatePort) ? "https" : "http"), u = s.ip === "127.0.0.1" || s.ip === "::1";
  if (!(!u && !["0.0.0.0", "::", n].includes(s.ip || "")))
    return { local: u, url: l + "://" + (u ? "127.0.0.1" : n) + ":" + s.publicPort + "/" };
}
var jd = /* @__PURE__ */ _('<p class="alert"> </p>'), Gd = /* @__PURE__ */ _("<option> </option>"), Hd = /* @__PURE__ */ _('<button type="button" class="btn"> </button>'), qd = /* @__PURE__ */ _('<label><input type="checkbox"/> </label>'), Kd = /* @__PURE__ */ _('<p class="alert">Maximal 100 Container</p>'), Wd = /* @__PURE__ */ _('<form><!> <div class="time-fields"><label>Aktion<select></select></label> <label> <input type="time" required=""/></label></div> <div class="week"></div> <label> <input type="search" placeholder="Filtern"/></label> <div class="timer-targets"></div> <!> <div class="controls"><button class="btn" type="button">Zurück</button> <button class="btn primary">Zeitplan speichern</button></div></form>'), Zd = /* @__PURE__ */ _('<p role="alert">Container fehlt oder wurde ersetzt. Auswahl bearbeiten.</p>'), Jd = /* @__PURE__ */ _('<button class="btn">Behalten</button> <button class="btn danger">Zeitplan entfernen</button>', 1), Xd = /* @__PURE__ */ _('<button class="plain">Bearbeiten</button> <button class="plain"> </button> <button class="plain">Entfernen</button>', 1), Qd = /* @__PURE__ */ _('<fieldset><legend> </legend> <span class="muted small"> </span> <p> </p> <!> <div class="controls"><!></div></fieldset>'), ef = /* @__PURE__ */ _('<p class="muted">Keine Zeitpläne</p>'), tf = /* @__PURE__ */ _('<!> <div class="controls"><button class="btn">Schließen</button> <button class="btn primary">Zeitplan anlegen</button></div>', 1), rf = /* @__PURE__ */ _('<p class="alert" role="alert"> </p>'), nf = /* @__PURE__ */ _('<dialog aria-labelledby="timer-title"><h2 id="timer-title"> </h2> <!> <!></dialog>');
function Co(e, t) {
  Ha(t, !0);
  const n = [], a = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"], i = { start: "Starten", stop: "Stoppen", restart: "Neu starten" };
  let s = kt(t, "call"), l = kt(t, "items"), u = kt(t, "initial"), f = kt(t, "close"), d, p = /* @__PURE__ */ N(void 0);
  function E(Q) {
    v(p, Q, !0), v(B, ""), v(Ce, 0), v(Tt, ""), v(ue, Q?.action ?? "start", !0), v(F, Q?.clock ?? "08:00", !0), v(V, Q ? [...Q.days] : [1, 2, 3, 4, 5, 6, 0], !0), v(
      L,
      Q ? Q.targets.filter((Ue) => l().some((rt) => rt.idFull === Ue.id && rt.name === Ue.name)).map((Ue) => Ue.id) : [],
      !0
    ), v(T, !0);
  }
  let T = /* @__PURE__ */ N(!1), A = /* @__PURE__ */ N(!1), B = /* @__PURE__ */ N(""), U = /* @__PURE__ */ N(""), D = /* @__PURE__ */ N(ar([])), ue = /* @__PURE__ */ N("start"), F = /* @__PURE__ */ N("08:00"), V = /* @__PURE__ */ N(ar([1, 2, 3, 4, 5, 6, 0])), L = /* @__PURE__ */ N(ar([])), Ce = /* @__PURE__ */ N(0), Tt = /* @__PURE__ */ N("");
  const Me = /* @__PURE__ */ xe(() => l().filter((Q) => r(L).includes(Q.idFull)).map((Q) => ({ id: Q.idFull, name: Q.name })));
  async function ge(Q, Ue) {
    if (!r(A)) {
      v(A, !0), v(B, "");
      try {
        const rt = await s()(Q, Ue);
        v(D, rt.timers, !0), v(U, rt.zone, !0), v(Ce, 0), Q === "POST" && (v(T, !1), v(L, [], !0), v(Tt, ""));
      } catch (rt) {
        v(B, rt.message, !0);
      } finally {
        v(A, !1);
      }
    }
  }
  xo(() => {
    d.showModal(), v(L, u().map((Q) => Q.idFull), !0), v(T, r(L).length > 0), ge("GET");
  });
  var tt = {
    get call() {
      return s();
    },
    set call(Q) {
      s(Q), Et();
    },
    get items() {
      return l();
    },
    set items(Q) {
      l(Q), Et();
    },
    get initial() {
      return u();
    },
    set initial(Q) {
      u(Q), Et();
    },
    get close() {
      return f();
    },
    set close(Q) {
      f(Q), Et();
    }
  }, ke = nf(), qe = x(ke), Rt = y(qe, !0), Ct = o(qe, 2);
  {
    var Kt = (Q) => {
      var Ue = Wd(), rt = x(Ue);
      {
        var Rr = (G) => {
          var Ee = xn(), K = ce(Ee);
          Ve(K, 17, () => r(p).targets.filter((ae) => !l().some((we) => we.idFull === ae.id && we.name === ae.name)), vt, (ae, we) => {
            var be = jd(), it = y(be);
            k(() => m(it, `${r(we).name ?? ""} fehlt oder wurde ersetzt. Bei Bedarf neu auswählen.`)), c(ae, be);
          }), c(G, Ee);
        };
        C(rt, (G) => {
          r(p) && G(Rr);
        });
      }
      var j = o(rt, 2), ut = x(j), Ge = o(x(ut));
      Ve(Ge, 21, () => Object.entries(i), vt, (G, Ee) => {
        var K = /* @__PURE__ */ xe(() => Cl(r(Ee), 2));
        let ae = () => r(K)[0], we = () => r(K)[1];
        var be = Gd(), it = y(be, !0), dt = {};
        k(() => {
          m(it, we()), dt !== (dt = ae()) && (be.value = (be.__value = dt) ?? "");
        }), c(G, be);
      }), g(Ge), En(Ge), g(ut);
      var de = o(ut, 2), Yt = x(de), nt = o(Yt);
      ur(nt), g(de), g(j);
      var P = o(j, 2);
      Ve(P, 20, () => [1, 2, 3, 4, 5, 6, 0], vt, (G, Ee) => {
        var K = Hd(), ae = y(K, !0);
        k(
          (we) => {
            ee(K, "aria-pressed", we), m(ae, a[Ee]);
          },
          [() => r(V).includes(Ee)]
        ), M("click", K, () => v(
          V,
          r(V).includes(Ee) ? r(V).filter((we) => we !== Ee) : [...r(V), Ee],
          !0
        )), c(G, K);
      }), g(P);
      var ne = o(P, 2), _e = x(ne), Te = o(_e);
      ur(Te), g(ne);
      var Ke = o(ne, 2);
      Ve(Ke, 21, () => l().filter((G) => G.name.toLowerCase().includes(r(Tt).toLowerCase())), vt, (G, Ee) => {
        var K = qd(), ae = x(K);
        ur(ae);
        var we, be = o(ae, 1, !0);
        g(K), k(() => {
          we !== (we = r(Ee).idFull) && (ae.value = (ae.__value = we) ?? ""), m(be, r(Ee).name);
        }), hs(
          n,
          [],
          ae,
          () => (r(Ee).idFull, r(L)),
          (it) => v(L, it)
        ), c(G, K);
      }), g(Ke);
      var Ft = o(Ke, 2);
      {
        var cr = (G) => {
          var Ee = Kd();
          c(G, Ee);
        };
        C(Ft, (G) => {
          r(Me).length > 100 && G(cr);
        });
      }
      var vr = o(Ft, 2), Ae = x(vr), at = o(Ae, 2);
      g(vr), g(Ue), k(() => {
        m(Yt, `Serverzeit · ${r(U) ?? ""}`), m(_e, `Container · ${r(Me).length ?? ""} ausgewählt`), Ae.disabled = r(A), at.disabled = r(A) || !r(V).length || !r(Me).length || r(Me).length > 100 || !r(U);
      }), sn("submit", Ue, (G) => {
        G.preventDefault(), ge("POST", {
          action: r(ue),
          clock: r(F),
          days: r(V),
          targets: r(Me),
          replace: r(p)?.id
        });
      }), wn(Ge, () => r(ue), (G) => v(ue, G)), Dr(nt, () => r(F), (G) => v(F, G)), Dr(Te, () => r(Tt), (G) => v(Tt, G)), M("click", Ae, () => {
        v(T, !1), v(B, "");
      }), c(Q, Ue);
    }, Wt = (Q) => {
      var Ue = tf(), rt = ce(Ue);
      Ve(
        rt,
        17,
        () => r(D),
        vt,
        (Ge, de) => {
          var Yt = Qd(), nt = x(Yt), P = y(nt), ne = o(nt, 2), _e = y(ne), Te = o(ne, 2), Ke = y(Te, !0), Ft = o(Te, 2);
          {
            var cr = (K) => {
              var ae = Zd();
              c(K, ae);
            }, vr = /* @__PURE__ */ xe(() => r(de).targets.some((K) => !l().some((ae) => ae.idFull === K.id && ae.name === K.name)));
            C(Ft, (K) => {
              r(vr) && K(cr);
            });
          }
          var Ae = o(Ft, 2), at = x(Ae);
          {
            var G = (K) => {
              var ae = Jd(), we = ce(ae), be = o(we, 2);
              k(() => be.disabled = r(A)), M("click", we, () => v(Ce, 0)), M("click", be, () => ge("PUT", { id: r(de).id, remove: !0 })), c(K, ae);
            }, Ee = (K) => {
              var ae = Xd(), we = ce(ae), be = o(we, 2), it = y(be, !0), dt = o(be, 2);
              k(() => {
                we.disabled = r(A), be.disabled = r(A), m(it, r(de).enabled ? "Pausieren" : "Aktivieren"), dt.disabled = r(A);
              }), M("click", we, () => E(r(de))), M("click", be, () => ge("PUT", { id: r(de).id, enabled: !r(de).enabled })), M("click", dt, () => v(Ce, r(de).id, !0)), c(K, ae);
            };
            C(at, (K) => {
              r(Ce) === r(de).id ? K(G) : K(Ee, -1);
            });
          }
          g(Ae), g(Yt), k(
            (K, ae) => {
              m(P, `#${r(de).id ?? ""} · ${i[r(de).action] ?? ""} · ${r(de).clock ?? ""} ${r(U) ?? ""}`), m(_e, `${r(de).enabled ? "Aktiv" : "Pausiert"} · ${K ?? ""}`), m(Ke, ae);
            },
            [
              () => r(de).days.length === 7 ? "Täglich" : r(de).days.map((K) => a[K]).join(", "),
              () => r(de).targets.map((K) => K.name).join(", ")
            ]
          ), c(Ge, Yt);
        },
        (Ge) => {
          var de = xn(), Yt = ce(de);
          {
            var nt = (P) => {
              var ne = ef();
              c(P, ne);
            };
            C(Yt, (P) => {
              r(A) || P(nt);
            });
          }
          c(Ge, de);
        }
      );
      var Rr = o(rt, 2), j = x(Rr), ut = o(j, 2);
      g(Rr), k(() => {
        j.disabled = r(A), ut.disabled = r(A) || !l().length;
      }), M("click", j, function(...Ge) {
        f()?.apply(this, Ge);
      }), M("click", ut, () => E()), c(Q, Ue);
    };
    C(Ct, (Q) => {
      r(T) ? Q(Kt) : Q(Wt, -1);
    });
  }
  var fr = o(Ct, 2);
  {
    var ir = (Q) => {
      var Ue = rf(), rt = y(Ue, !0);
      k(() => m(rt, r(B))), c(Q, Ue);
    };
    C(fr, (Q) => {
      r(B) && Q(ir);
    });
  }
  return g(ke), Bs(ke, (Q) => d = Q, () => d), k(() => m(Rt, r(T) ? r(p) ? "Zeitplan bearbeiten" : "Zeitplan anlegen" : "Zeitpläne")), sn("cancel", ke, (Q) => {
    r(A) ? Q.preventDefault() : f()();
  }), c(e, ke), qa(tt);
}
Si(["click"]);
Di(Co, { call: {}, items: {}, initial: {}, close: {} }, [], [], { mode: "open" });
var Wi = /* @__PURE__ */ _("<option> </option>"), af = /* @__PURE__ */ _('<fieldset><legend> </legend> <div class="controls"><select><option>Läuft</option><option>Healthcheck bestanden</option></select> <button class="plain">Entfernen</button></div></fieldset>'), sf = /* @__PURE__ */ _('<!> <label>Mindestlaufzeit je Dienst (Sekunden)<input type="number" min="0" max="15"/></label>', 1), lf = /* @__PURE__ */ _('<label>Start nach<select><option>Dienst wählen</option><!></select></label> <button class="plain">Hinzufügen</button>', 1), of = /* @__PURE__ */ _('<p class="muted small">Serverweit für NexOS-Starts. Autostart beim Bearbeiten des Containers auf NexOS umstellen.</p> <label>Container<select></select></label> <!> <!>', 1), uf = /* @__PURE__ */ _("<p> </p>"), df = /* @__PURE__ */ _("<h3>Stoppen</h3><p> </p>", 1), ff = /* @__PURE__ */ _("<h3>Starten</h3><p> </p>", 1), cf = /* @__PURE__ */ _("<!> <!>", 1), vf = /* @__PURE__ */ _('<p class="muted"> </p>'), pf = /* @__PURE__ */ _("<p>Maximal 100 Container pro Auftrag.</p>"), _f = /* @__PURE__ */ _('<button class="plain">Zeitplan anlegen</button> <label>Aktion<select></select></label> <!> <!> <!>', 1), hf = /* @__PURE__ */ _('<p role="alert" class="alert"> </p>'), gf = /* @__PURE__ */ _('<dialog class="group-dialog" aria-labelledby="group-title"><h2 id="group-title"> </h2> <!> <!> <div class="controls"><button class="btn">Abbrechen</button> <button class="btn primary"> </button></div></dialog>');
function Ao(e, t) {
  Ha(t, !0);
  let n = kt(t, "items"), a = kt(t, "edit"), i = kt(t, "schedule"), s = kt(t, "call"), l = kt(t, "check"), u = kt(t, "close"), f, d = /* @__PURE__ */ N(void 0), p = /* @__PURE__ */ N(!1), E = /* @__PURE__ */ N(""), T = /* @__PURE__ */ N(""), A = /* @__PURE__ */ N("");
  const B = {
    start: "Starten",
    stop: "Stoppen",
    restart: "Neu starten",
    check: "Updates prüfen"
  };
  let U = /* @__PURE__ */ N("restart");
  const D = /* @__PURE__ */ xe(() => n().map((j) => j.name)), ue = /* @__PURE__ */ xe(() => [
    .../* @__PURE__ */ new Set([...Object.keys(r(d)?.entries ?? {}), ...r(D)])
  ]);
  function F(j) {
    return r(d) && Object.hasOwn(r(d).entries, j) ? r(d).entries[j] : void 0;
  }
  const V = /* @__PURE__ */ xe(() => F(r(T))), L = /* @__PURE__ */ xe(() => r(D).filter((j) => j !== r(T) && !Object.hasOwn(r(V)?.after ?? {}, j))), Ce = /* @__PURE__ */ xe(() => n().filter((j) => r(U) === "check" || (r(U) === "start" ? ["created", "exited"].includes(j.state) : j.state === "running"))), Tt = /* @__PURE__ */ xe(() => {
    const j = /* @__PURE__ */ new Set(), ut = [];
    function Ge(de) {
      j.has(de) || (j.add(de), Object.keys(F(de)?.after ?? {}).sort().forEach(Ge), r(Ce).some((Yt) => Yt.name === de) && ut.push(de));
    }
    return r(Ce).forEach((de) => Ge(de.name)), ut;
  });
  function Me() {
    if (!r(d) || !r(A)) return;
    const j = { ...r(V)?.after, [r(A)]: !1 };
    r(d).entries[r(T)] = { after: j, delay: r(V)?.delay ?? 0 }, v(A, "");
  }
  function ge(j) {
    !r(d) || !r(V) || (delete r(V).after[j], Object.keys(r(V).after).length || delete r(d).entries[r(T)]);
  }
  xo(async () => {
    f.showModal();
    try {
      v(d, await s()("GET"), !0), v(T, r(ue)[0] ?? "", !0), r(Ce).length || v(U, "start");
    } catch (j) {
      v(E, j.message, !0);
    }
  });
  async function tt() {
    if (!(!r(d) || r(p))) {
      v(p, !0), v(E, "");
      try {
        if (a())
          await s()("PUT", r(d)), u()("Startregeln gespeichert.");
        else if (r(U) === "check")
          await l()(r(Ce).map((j) => j.idFull)), u()();
        else {
          const j = r(Ce).map((Ge) => ({
            name: Ge.name,
            id: Ge.idFull,
            state: Ge.state,
            action: r(U),
            confirm: Ge.name
          })), ut = await s()("POST", {
            revision: r(d).revision,
            action: r(U),
            members: j
          });
          u()("Auftrag #" + ut.id + " · " + B[r(U)], ut.id);
        }
      } catch (j) {
        v(E, j.message, !0);
      } finally {
        v(p, !1);
      }
    }
  }
  var ke = {
    get items() {
      return n();
    },
    set items(j) {
      n(j), Et();
    },
    get edit() {
      return a();
    },
    set edit(j) {
      a(j), Et();
    },
    get schedule() {
      return i();
    },
    set schedule(j) {
      i(j), Et();
    },
    get call() {
      return s();
    },
    set call(j) {
      s(j), Et();
    },
    get check() {
      return l();
    },
    set check(j) {
      l(j), Et();
    },
    get close() {
      return u();
    },
    set close(j) {
      u(j), Et();
    }
  }, qe = gf(), Rt = x(qe), Ct = y(Rt, !0), Kt = o(Rt, 2);
  {
    var Wt = (j) => {
      var ut = xn(), Ge = ce(ut);
      {
        var de = (nt) => {
          var P = of(), ne = o(ce(P), 2), _e = o(x(ne));
          Ve(_e, 21, () => r(ue), vt, (Ae, at) => {
            var G = Wi(), Ee = y(G), K = {};
            k(
              (ae, we) => {
                m(Ee, `${r(at) ?? ""}${ae ?? ""}${we ?? ""}`), K !== (K = r(at)) && (G.value = (G.__value = K) ?? "");
              },
              [
                () => r(D).includes(r(at)) ? "" : " (fehlt)",
                () => F(r(at)) ? " · geregelt" : ""
              ]
            ), c(Ae, G);
          }), g(_e), En(_e), g(ne);
          var Te = o(ne, 2);
          {
            var Ke = (Ae) => {
              var at = sf(), G = ce(at);
              Ve(G, 17, () => Object.keys(r(V).after), vt, (ae, we) => {
                var be = af(), it = x(be), dt = y(it, !0), Zt = o(it, 2), Jt = x(Zt), Ir = x(Jt);
                Ir.value = Ir.__value = !1;
                var st = o(Ir);
                st.value = st.__value = !0, g(Jt), En(Jt);
                var Er = o(Jt, 2);
                g(Zt), g(be), k(() => {
                  m(dt, r(we)), ee(Jt, "aria-label", "Bedingung " + r(we));
                }), wn(Jt, () => r(V).after[r(we)], (Cr) => r(V).after[r(we)] = Cr), M("click", Er, () => ge(r(we))), c(ae, be);
              });
              var Ee = o(G, 2), K = o(x(Ee));
              ur(K), g(Ee), Dr(K, () => r(V).delay, (ae) => r(V).delay = ae), c(Ae, at);
            };
            C(Te, (Ae) => {
              r(V) && Ae(Ke);
            });
          }
          var Ft = o(Te, 2);
          {
            var cr = (Ae) => {
              var at = lf(), G = ce(at), Ee = o(x(G)), K = x(Ee);
              K.value = K.__value = "";
              var ae = o(K);
              Ve(ae, 17, () => r(L), vt, (be, it) => {
                var dt = Wi(), Zt = y(dt, !0), Jt = {};
                k(() => {
                  m(Zt, r(it)), Jt !== (Jt = r(it)) && (dt.value = (dt.__value = Jt) ?? "");
                }), c(be, dt);
              }), g(Ee), En(Ee), g(G);
              var we = o(G, 2);
              k(() => we.disabled = !r(A)), wn(Ee, () => r(A), (be) => v(A, be)), M("click", we, Me), c(Ae, at);
            }, vr = /* @__PURE__ */ xe(() => r(D).includes(r(T)));
            C(Ft, (Ae) => {
              r(vr) && Ae(cr);
            });
          }
          M("change", _e, () => v(A, "")), wn(_e, () => r(T), (Ae) => v(T, Ae)), c(nt, P);
        }, Yt = (nt) => {
          var P = _f(), ne = ce(P), _e = o(ne, 2), Te = o(x(_e));
          Ve(Te, 21, () => Object.entries(B), vt, (G, Ee) => {
            var K = /* @__PURE__ */ xe(() => Cl(r(Ee), 2));
            let ae = () => r(K)[0], we = () => r(K)[1];
            var be = Wi(), it = y(be, !0), dt = {};
            k(() => {
              m(it, we()), dt !== (dt = ae()) && (be.value = (be.__value = dt) ?? "");
            }), c(G, be);
          }), g(Te), En(Te), g(_e);
          var Ke = o(_e, 2);
          {
            var Ft = (G) => {
              var Ee = xn(), K = ce(Ee);
              {
                var ae = (be) => {
                  var it = uf(), dt = y(it, !0);
                  k((Zt) => m(dt, Zt), [() => r(Ce).map((Zt) => Zt.name).join(", ")]), c(be, it);
                }, we = (be) => {
                  var it = cf(), dt = ce(it);
                  {
                    var Zt = (st) => {
                      var Er = df(), Cr = o(ce(Er)), sr = y(Cr, !0);
                      k((wr) => m(sr, wr), [() => [...r(Tt)].reverse().join(" → ")]), c(st, Er);
                    };
                    C(dt, (st) => {
                      r(U) !== "start" && st(Zt);
                    });
                  }
                  var Jt = o(dt, 2);
                  {
                    var Ir = (st) => {
                      var Er = ff(), Cr = o(ce(Er)), sr = y(Cr, !0);
                      k((wr) => m(sr, wr), [() => r(Tt).join(" → ")]), c(st, Er);
                    };
                    C(Jt, (st) => {
                      r(U) !== "stop" && st(Ir);
                    });
                  }
                  c(be, it);
                };
                C(K, (be) => {
                  r(U) === "check" ? be(ae) : be(we, -1);
                });
              }
              c(G, Ee);
            };
            C(Ke, (G) => {
              r(Ce).length && G(Ft);
            });
          }
          var cr = o(Ke, 2);
          {
            var vr = (G) => {
              var Ee = vf(), K = y(Ee);
              k((ae) => m(K, `Übersprungen · ${ae ?? ""}`), [
                () => n().filter((ae) => !r(Ce).includes(ae)).map((ae) => ae.name).join(", ")
              ]), c(G, Ee);
            };
            C(cr, (G) => {
              r(Ce).length < n().length && G(vr);
            });
          }
          var Ae = o(cr, 2);
          {
            var at = (G) => {
              var Ee = pf();
              c(G, Ee);
            };
            C(Ae, (G) => {
              r(Ce).length > 100 && G(at);
            });
          }
          M("click", ne, function(...G) {
            i()?.apply(this, G);
          }), wn(Te, () => r(U), (G) => v(U, G)), c(nt, P);
        };
        C(Ge, (nt) => {
          a() ? nt(de) : nt(Yt, -1);
        });
      }
      c(j, ut);
    };
    C(Kt, (j) => {
      r(d) && j(Wt);
    });
  }
  var fr = o(Kt, 2);
  {
    var ir = (j) => {
      var ut = hf(), Ge = y(ut, !0);
      k(() => m(Ge, r(E))), c(j, ut);
    };
    C(fr, (j) => {
      r(E) && j(ir);
    });
  }
  var Q = o(fr, 2), Ue = x(Q), rt = o(Ue, 2), Rr = y(rt, !0);
  return g(Q), g(qe), Bs(qe, (j) => f = j, () => f), k(
    (j) => {
      m(Ct, a() ? "Startregeln" : n().length + " Container"), Ue.disabled = r(p), rt.disabled = j, m(Rr, a() ? "Speichern" : B[r(U)] + " (" + r(Ce).length + ")");
    },
    [
      () => !r(d) || r(p) || (a() ? !!r(A) || !!r(V) && (!Number.isInteger(r(V).delay) || r(V).delay < 0 || r(V).delay > 15) : !r(Ce).length || r(Ce).length > 100)
    ]
  ), sn("cancel", qe, (j) => {
    r(p) ? j.preventDefault() : u()();
  }), M("click", Ue, () => u()()), M("click", rt, tt), c(e, qe), qa(ke);
}
Si(["change", "click"]);
Di(
  Ao,
  {
    items: {},
    edit: {},
    schedule: {},
    call: {},
    check: {},
    close: {}
  },
  [],
  [],
  { mode: "open" }
);
const mf = () => ({
  setTimeout: (e, t) => globalThis.setTimeout(e, t),
  clearTimeout: (e) => globalThis.clearTimeout(e),
  isHidden: () => document.hidden,
  onVisibility: (e) => (document.addEventListener("visibilitychange", e), () => document.removeEventListener("visibilitychange", e))
});
function bf(e) {
  const t = e?.status;
  return typeof t == "number" ? t : 0;
}
function xf(e) {
  const t = e?.retryAfterMs;
  return typeof t == "number" && Number.isFinite(t) && t >= 0 ? t : void 0;
}
function Ef(e) {
  const t = e.deps;
  let n = !1, a = !1, i, s = null;
  const l = () => {
    i !== void 0 && t.clearTimeout(i), i = void 0;
  }, u = (T) => {
    l(), !(n || t.isHidden()) && (i = t.setTimeout(() => {
      i = void 0, d();
    }, T));
  }, f = (T) => {
    n = !0, l(), E(), e.onstop(T);
  }, d = async () => {
    if (n || a || t.isHidden()) return;
    a = !0, s = new AbortController();
    const T = s, A = t.setTimeout(() => T.abort(), e.timeoutMs);
    let B = e.intervalMs;
    try {
      await e.request(T.signal);
    } catch (U) {
      if (n) return;
      const D = bf(U);
      if (D === 401 || D === 403) {
        e.onerror(U), f(D);
        return;
      }
      D === 429 && (B = xf(U) ?? e.intervalMs), e.onerror(U);
    } finally {
      t.clearTimeout(A), a = !1, s === T && (s = null);
    }
    u(B);
  }, p = () => {
    n || (t.isHidden() ? l() : !a && i === void 0 && d());
  }, E = t.onVisibility(p);
  return d(), () => {
    n = !0, l(), s?.abort(), E();
  };
}
var Zi = /* @__PURE__ */ _('<p class="muted" role="status">Lädt …</p>'), ul = /* @__PURE__ */ _('<div class="alert" role="alert"><p> </p> <button class="btn" type="button">Erneut versuchen</button></div>'), wf = /* @__PURE__ */ _('<span class="badge warn">Ja, voller Zugriff auf den Server</span>'), yf = /* @__PURE__ */ _('<div class="meters"><div><div class="row"><span>Prozessor</span><strong> </strong></div> <div class="meter" role="img"><span></span></div></div> <div><div class="row"><span>Arbeitsspeicher</span><strong> </strong></div> <div class="meter" role="img"><span></span></div></div></div> <dl class="kv"><dt>Netzwerk empfangen</dt><dd> </dd> <dt>Netzwerk gesendet</dt><dd> </dd> <dt>Prozesse</dt><dd> </dd></dl> <p class="muted small">Wird alle 5 Sekunden aktualisiert.</p>', 1), kf = /* @__PURE__ */ _('<p class="alert" role="alert"> </p>'), Tf = /* @__PURE__ */ _('<section class="panel"><h3>Auslastung</h3> <!></section>'), Rf = /* @__PURE__ */ _('<p class="muted">Keine Ports veröffentlicht.</p>'), Cf = /* @__PURE__ */ _('<li class="mono"> </li>'), dl = /* @__PURE__ */ _('<ul class="list"></ul>'), Af = /* @__PURE__ */ _('<p class="muted">Mit keinem Netzwerk verbunden.</p>'), Sf = /* @__PURE__ */ _('<span class="mono muted"> </span>'), Df = /* @__PURE__ */ _("<li> <!></li>"), Nf = /* @__PURE__ */ _('<p class="muted">Keine Einhängungen.</p>'), Ff = /* @__PURE__ */ _('<tr><td> </td><td class="mono"> </td><td class="mono"> </td><td> </td></tr>'), Of = /* @__PURE__ */ _('<div class="table-wrap"><table><thead><tr><th>Art</th><th>Quelle</th><th>Ziel im Container</th><th>Zugriff</th></tr></thead><tbody></tbody></table></div>'), If = /* @__PURE__ */ _('<p class="muted">Keine Umgebungsvariablen gesetzt.</p>'), $f = /* @__PURE__ */ _('<span class="badge muted">verborgen</span>'), Mf = /* @__PURE__ */ _('<dt class="mono"> </dt> <dd class="mono"> <!></dd>', 1), zf = /* @__PURE__ */ _('<dl class="kv"></dl> <p class="muted small">Werte, die der Server als geheim erkennt, werden durch *** ersetzt.</p>', 1), Lf = /* @__PURE__ */ _('<section class="panel"><h2 class="detail-title"> <span> </span></h2> <dl class="kv"><dt>Image</dt><dd> </dd> <dt>Kennung</dt><dd class="mono"> </dd> <dt>Erstellt</dt><dd> </dd> <dt>Neustart-Richtlinie</dt><dd> </dd> <dt>Netzwerkmodus</dt><dd> </dd> <dt>Privilegiert</dt><dd><!></dd></dl></section> <!> <section class="panel"><h3>Ports</h3> <!></section> <section class="panel"><h3>Netzwerke</h3> <!></section> <section class="panel"><h3>Einhängungen</h3> <!></section> <section class="panel"><h3>Grenzen</h3> <dl class="kv"><dt>Arbeitsspeicher</dt><dd> </dd> <dt>Prozessorkerne</dt><dd> </dd> <dt>Prozesse</dt><dd> </dd></dl></section> <section class="panel"><h3>Umgebungsvariablen</h3> <!></section>', 1), Bf = /* @__PURE__ */ _('<p class="muted small">Das Protokoll ist zu lang und wurde am Ende gekürzt.</p>'), Pf = /* @__PURE__ */ _('<p class="muted">Das Protokoll ist leer.</p>'), Vf = /* @__PURE__ */ _('<pre class="log" tabindex="0" aria-label="Protokoll des Containers"> </pre>'), Yf = /* @__PURE__ */ _("<!> <!>", 1), Uf = /* @__PURE__ */ _('<div class="bar start"><button class="btn" type="button">← Zurück zur Liste</button> <button class="btn" type="button">Aktualisieren</button></div> <!> <!> <section class="panel"><div class="row"><h3>Protokoll</h3> <label class="tail">Letzte Zeilen <select><option>100</option><option>200</option><option>500</option><option>1000</option></select></label></div> <!></section>', 1);
function So(e, t) {
  Ha(t, !0);
  let n = kt(t, "apiBase"), a = kt(t, "id"), i = kt(t, "onback"), s = kt(t, "onunauthorized", 7, () => {
  }), l = /* @__PURE__ */ N(null), u = /* @__PURE__ */ N("loading"), f = /* @__PURE__ */ N(""), d = /* @__PURE__ */ N(0), p = /* @__PURE__ */ N(null), E = /* @__PURE__ */ N(""), T = /* @__PURE__ */ N(200), A = /* @__PURE__ */ N(null), B = /* @__PURE__ */ N("loading"), U = /* @__PURE__ */ N(""), D = /* @__PURE__ */ N(0), ue = /* @__PURE__ */ N(void 0);
  en(() => {
    r(ue)?.focus();
  });
  const F = (P, ne) => (P instanceof yn && P.status === 401 && s()(), P instanceof yn ? P.message : ne);
  en(() => {
    const P = n(), ne = a();
    r(d);
    const _e = new AbortController();
    return v(u, "loading"), v(f, ""), ln(P, `/containers/${encodeURIComponent(ne)}`, _e.signal).then((Te) => {
      v(l, Te, !0), v(u, "ready");
    }).catch((Te) => {
      _e.signal.aborted || (v(f, F(Te, "Der Container konnte nicht geladen werden."), !0), v(u, "error"));
    }), () => _e.abort();
  }), en(() => {
    const P = n(), ne = a();
    if (!(r(l)?.state === "running")) {
      v(p, null), v(E, "");
      return;
    }
    return Ef({
      intervalMs: 5e3,
      timeoutMs: 4e3,
      deps: mf(),
      request: async (Te) => {
        v(p, await ln(P, `/containers/${encodeURIComponent(ne)}/stats`, Te), !0), v(E, "");
      },
      onerror: (Te) => {
        v(E, F(Te, "Die Auslastung konnte nicht geladen werden."), !0);
      },
      onstop: () => {
      }
    });
  }), en(() => {
    const P = n(), ne = a(), _e = r(T);
    r(D);
    const Te = new AbortController();
    return v(B, "loading"), v(U, ""), ln(P, `/containers/${encodeURIComponent(ne)}/logs?tail=${_e}`, Te.signal).then((Ke) => {
      v(A, Ke, !0), v(B, "ready");
    }).catch((Ke) => {
      Te.signal.aborted || (v(U, F(Ke, "Das Protokoll konnte nicht geladen werden."), !0), v(B, "error"));
    }), () => Te.abort();
  });
  const V = /* @__PURE__ */ xe(() => r(l) ? To(r(l).state) : null), L = /* @__PURE__ */ xe(() => (r(l)?.env ?? []).map(Vd)), Ce = (P, ne) => !P || P <= 0 ? "unbegrenzt" : ne(P);
  var Tt = {
    get apiBase() {
      return n();
    },
    set apiBase(P) {
      n(P), Et();
    },
    get id() {
      return a();
    },
    set id(P) {
      a(P), Et();
    },
    get onback() {
      return i();
    },
    set onback(P) {
      i(P), Et();
    },
    get onunauthorized() {
      return s();
    },
    set onunauthorized(P = () => {
    }) {
      s(P), Et();
    }
  }, Me = Uf(), ge = ce(Me), tt = x(ge);
  Bs(tt, (P) => v(ue, P), () => r(ue));
  var ke = o(tt, 2);
  g(ge);
  var qe = o(ge, 2);
  {
    var Rt = (P) => {
      var ne = Zi();
      c(P, ne);
    }, Ct = (P) => {
      var ne = ul(), _e = x(ne), Te = y(_e, !0), Ke = o(_e, 2);
      g(ne), k(() => m(Te, r(f))), M("click", Ke, () => jr(d)), c(P, ne);
    };
    C(qe, (P) => {
      r(u) === "loading" && !r(l) ? P(Rt) : r(u) === "error" && P(Ct, 1);
    });
  }
  var Kt = o(qe, 2);
  {
    var Wt = (P) => {
      var ne = Lf(), _e = ce(ne), Te = x(_e), Ke = x(Te), Ft = o(Ke), cr = y(Ft, !0);
      g(Te);
      var vr = o(Te, 2), Ae = o(x(vr)), at = y(Ae, !0), G = o(Ae, 3), Ee = y(G, !0), K = o(G, 3), ae = y(K, !0), we = o(K, 3), be = y(we, !0), it = o(we, 3), dt = y(it, !0), Zt = o(it, 3), Jt = x(Zt);
      {
        var Ir = (he) => {
          var ve = wf();
          c(he, ve);
        }, st = (he) => {
          var ve = Nn("Nein");
          c(he, ve);
        };
        C(Jt, (he) => {
          r(l).privileged ? he(Ir) : he(st, -1);
        });
      }
      g(Zt), g(vr), g(_e);
      var Er = o(_e, 2);
      {
        var Cr = (he) => {
          var ve = Tf(), zt = o(x(ve), 2);
          {
            var wt = (We) => {
              var tr = yf(), Ot = ce(tr), gt = x(Ot), pr = x(gt), _r = o(x(pr)), ye = y(_r, !0);
              g(pr);
              var It = o(pr, 2), rr = x(It);
              let ha;
              g(It), g(gt);
              var Dn = o(gt, 2), Zr = x(Dn), ga = o(x(Zr)), ma = y(ga);
              g(Zr);
              var Hn = o(Zr, 2), ba = x(Hn);
              let qn;
              g(Hn), g(Dn), g(Ot);
              var xa = o(Ot, 2), Ea = o(x(xa)), Oi = y(Ea, !0), Xa = o(Ea, 3), Qa = y(Xa, !0), Ii = o(Xa, 3), $i = y(Ii, !0);
              g(xa), Fn(2), k(
                (Mi, zi, h, w, R, q, W, b, Lt) => {
                  m(ye, Mi), ee(It, "aria-label", zi), ha = il(rr, "", ha, { width: h }), m(ma, `${w ?? ""}${R ?? ""}`), ee(Hn, "aria-label", q), qn = il(ba, "", qn, { width: W }), m(Oi, b), m(Qa, Lt), m($i, r(p).pids);
                },
                [
                  () => si(r(p).cpuPercent),
                  () => "Prozessor " + si(r(p).cpuPercent),
                  () => ol(r(p).cpuPercent) + "%",
                  () => on(r(p).memoryBytes),
                  () => r(p).memoryLimitBytes > 0 ? " von " + on(r(p).memoryLimitBytes) : "",
                  () => "Arbeitsspeicher " + si(r(p).memoryPercent),
                  () => ol(r(p).memoryPercent) + "%",
                  () => on(r(p).networkRxBytes),
                  () => on(r(p).networkTxBytes)
                ]
              ), c(We, tr);
            }, Gt = (We) => {
              var tr = kf(), Ot = y(tr, !0);
              k(() => m(Ot, r(E))), c(We, tr);
            }, ht = (We) => {
              var tr = Zi();
              c(We, tr);
            };
            C(zt, (We) => {
              r(p) ? We(wt) : r(E) ? We(Gt, 1) : We(ht, -1);
            });
          }
          g(ve), c(he, ve);
        };
        C(Er, (he) => {
          r(l).state === "running" && he(Cr);
        });
      }
      var sr = o(Er, 2), wr = o(x(sr), 2);
      {
        var Ja = (he) => {
          var ve = Rf();
          c(he, ve);
        }, Ni = (he) => {
          var ve = dl();
          Ve(ve, 21, () => r(l).ports ?? [], vt, (zt, wt) => {
            var Gt = Cf(), ht = y(Gt, !0);
            k((We) => m(ht, We), [() => Ro(r(wt))]), c(zt, Gt);
          }), g(ve), c(he, ve);
        };
        C(wr, (he) => {
          (r(l).ports ?? []).length === 0 ? he(Ja) : he(Ni, -1);
        });
      }
      g(sr);
      var ea = o(sr, 2), Fi = o(x(ea), 2);
      {
        var He = (he) => {
          var ve = Af();
          c(he, ve);
        }, ta = (he) => {
          var ve = dl();
          Ve(ve, 21, () => r(l).networks ?? [], vt, (zt, wt) => {
            var Gt = Df(), ht = x(Gt, !0), We = o(ht);
            {
              var tr = (Ot) => {
                var gt = Sf(), pr = y(gt);
                k(() => m(pr, `(${r(wt).ip ?? ""})`)), c(Ot, gt);
              };
              C(We, (Ot) => {
                r(wt).ip && Ot(tr);
              });
            }
            g(Gt), k(() => m(ht, r(wt).name)), c(zt, Gt);
          }), g(ve), c(he, ve);
        };
        C(Fi, (he) => {
          (r(l).networks ?? []).length === 0 ? he(He) : he(ta, -1);
        });
      }
      g(ea);
      var Rn = o(ea, 2), Yn = o(x(Rn), 2);
      {
        var ca = (he) => {
          var ve = Nf();
          c(he, ve);
        }, Un = (he) => {
          var ve = Of(), zt = x(ve), wt = o(x(zt));
          Ve(wt, 21, () => r(l).mounts ?? [], vt, (Gt, ht) => {
            var We = Ff(), tr = x(We), Ot = y(tr, !0), gt = o(tr), pr = y(gt, !0), _r = o(gt), ye = y(_r, !0), It = o(_r), rr = y(It, !0);
            g(We), k(() => {
              m(Ot, r(ht).type), m(pr, r(ht).name || r(ht).source), m(ye, r(ht).destination), m(rr, r(ht).rw ? "Lesen und Schreiben" : "Nur lesen");
            }), c(Gt, We);
          }), g(wt), g(zt), g(ve), c(he, ve);
        };
        C(Yn, (he) => {
          (r(l).mounts ?? []).length === 0 ? he(ca) : he(Un, -1);
        });
      }
      g(Rn);
      var Cn = o(Rn, 2), qr = o(x(Cn), 2), Kr = o(x(qr)), An = y(Kr, !0), va = o(Kr, 3), pa = y(va, !0), gn = o(va, 3), jn = y(gn, !0);
      g(qr), g(Cn);
      var Sn = o(Cn, 2), _a = o(x(Sn), 2);
      {
        var Gn = (he) => {
          var ve = If();
          c(he, ve);
        }, Wr = (he) => {
          var ve = zf(), zt = ce(ve);
          Ve(zt, 21, () => r(L), vt, (wt, Gt) => {
            var ht = Mf(), We = ce(ht), tr = y(We, !0), Ot = o(We, 2), gt = x(Ot, !0), pr = o(gt);
            {
              var _r = (ye) => {
                var It = $f();
                c(ye, It);
              };
              C(pr, (ye) => {
                r(Gt).secret && ye(_r);
              });
            }
            g(Ot), k(() => {
              m(tr, r(Gt).name), m(gt, r(Gt).value);
            }), c(wt, ht);
          }), g(zt), Fn(2), c(he, ve);
        };
        C(_a, (he) => {
          r(L).length === 0 ? he(Gn) : he(Wr, -1);
        });
      }
      g(Sn), k(
        (he, ve, zt, wt) => {
          m(Ke, `${r(l).name ?? ""} `), Yr(Ft, 1, `badge ${r(V).tone ?? ""}`), m(cr, r(V).label), m(at, r(l).image), m(Ee, r(l).id), m(ae, he), m(be, r(l).restartPolicy || "keine"), m(dt, r(l).networkMode || "–"), m(An, ve), m(pa, zt), m(jn, wt);
        },
        [
          () => li(r(l).created),
          () => Ce(r(l).limits?.memoryBytes, on),
          () => Ce(r(l).limits?.cpus, (he) => String(he).replace(".", ",")),
          () => Ce(r(l).limits?.pidsLimit, String)
        ]
      ), c(P, ne);
    };
    C(Kt, (P) => {
      r(l) && r(V) && P(Wt);
    });
  }
  var fr = o(Kt, 2), ir = x(fr), Q = o(x(ir), 2), Ue = o(x(Q)), rt = x(Ue);
  rt.value = rt.__value = 100;
  var Rr = o(rt);
  Rr.value = Rr.__value = 200;
  var j = o(Rr);
  j.value = j.__value = 500;
  var ut = o(j);
  ut.value = ut.__value = 1e3, g(Ue), En(Ue), g(Q), g(ir);
  var Ge = o(ir, 2);
  {
    var de = (P) => {
      var ne = Zi();
      c(P, ne);
    }, Yt = (P) => {
      var ne = ul(), _e = x(ne), Te = y(_e, !0), Ke = o(_e, 2);
      g(ne), k(() => m(Te, r(U))), M("click", Ke, () => jr(D)), c(P, ne);
    }, nt = (P) => {
      var ne = Yf(), _e = ce(ne);
      {
        var Te = (Ae) => {
          var at = Bf();
          c(Ae, at);
        };
        C(_e, (Ae) => {
          r(A).truncated && Ae(Te);
        });
      }
      var Ke = o(_e, 2);
      {
        var Ft = (Ae) => {
          var at = Pf();
          c(Ae, at);
        }, cr = /* @__PURE__ */ xe(() => r(A).text.trim() === ""), vr = (Ae) => {
          var at = Vf(), G = y(at, !0);
          k(() => m(G, r(A).text)), c(Ae, at);
        };
        C(Ke, (Ae) => {
          r(cr) ? Ae(Ft) : Ae(vr, -1);
        });
      }
      c(P, ne);
    };
    C(Ge, (P) => {
      r(B) === "loading" && !r(A) ? P(de) : r(B) === "error" ? P(Yt, 1) : r(A) && P(nt, 2);
    });
  }
  return g(fr), M("click", tt, function(...P) {
    i()?.apply(this, P);
  }), M("click", ke, () => {
    jr(d), jr(D);
  }), wn(Ue, () => r(T), (P) => v(T, P)), c(e, Me), qa(Tt);
}
Si(["click"]);
Di(So, { apiBase: {}, id: {}, onback: {}, onunauthorized: {} }, [], [], { mode: "open" });
function Do(e, t, n) {
  const a = e.filter((i) => i !== t);
  return a.splice(Math.max(0, n), 0, t), a;
}
function gs() {
  return { alias: "", icon: "", tags: [], folder: "" };
}
function ms(e, t) {
  return Object.hasOwn(e.cards, t) || (e.cards[t] = gs()), e.cards[t];
}
function jf(e, t, n, a, i) {
  ms(e, t).folder = n, Do(a, t, i).forEach((s, l) => ms(e, s).rank = l + 1);
}
function fl(e, t, n) {
  const a = Object.hasOwn(e.cards, t) ? e.cards[t] : gs(), i = Object.hasOwn(e.cards, n) ? e.cards[n] : gs();
  return (a.rank || 1 / 0) - (i.rank || 1 / 0) || (a.alias || t).localeCompare(i.alias || n, "de", { numeric: !0 });
}
const Gf = /* @__PURE__ */ new Map([
  ["immich", "📷"],
  ["immich-server", "📷"],
  ["paperless-ngx", "📄"],
  ["navidrome", "🎧"],
  ["audiobookshelf", "📚"],
  ["home-assistant", "🏠"],
  ["homeassistant", "🏠"],
  ["grafana", "📈"],
  ["prometheus", "📊"],
  ["uptime-kuma", "💓"],
  ["nextcloud", "☁️"],
  ["vaultwarden", "🔐"],
  ["minecraft-server", "🎮"],
  ["steam-headless", "🎮"],
  ["steamcmd", "🎮"],
  ["qbittorrent", "⬇️"],
  ["sabnzbd", "⬇️"],
  ["syncthing", "🔁"],
  ["pihole", "🛡️"],
  ["adguardhome", "🛡️"],
  ["gitea", "🛠️"],
  ["gitlab-ce", "🛠️"],
  ["code-server", "🛠️"],
  ["sonarr", "📺"],
  ["radarr", "🎬"]
]);
function cl(e) {
  return Gf.get(e.split("@")[0].split("/").pop()?.split(":")[0].toLowerCase() ?? "");
}
async function Hf(e) {
  if (e.size > 1048576 || !["image/png", "image/svg+xml"].includes(e.type)) throw Error("PNG oder SVG bis 1 MiB auswählen.");
  let t = e;
  if (e.type === "image/svg+xml") {
    const u = await e.text(), f = () => {
      throw Error("Für dieses SVG bitte eine PNG-Version verwenden.");
    };
    /<!DOCTYPE|<!ENTITY|<\?xml-stylesheet/i.test(u) && f();
    const d = new DOMParser().parseFromString(u, "image/svg+xml").documentElement;
    (d.localName !== "svg" || d.namespaceURI !== "http://www.w3.org/2000/svg") && f();
    const p = [d, ...d.querySelectorAll("*")];
    p.length > 2e3 && f();
    for (const E of p) {
      ["svg", "g", "path", "circle", "line", "ellipse", "polygon", "polyline", "rect", "title", "desc", "defs", "linearGradient", "radialGradient", "stop", "clipPath"].includes(E.localName) || f();
      for (const T of E.attributes)
        (/^(on|style|href|src)/i.test(T.localName) || /url\s*\(\s*[^#]|javascript:|data:/i.test(T.value)) && f();
    }
    t = new Blob([new XMLSerializer().serializeToString(d)], { type: e.type });
  } else {
    const u = new DataView(await e.slice(0, 24).arrayBuffer());
    if (u.byteLength < 24 || u.getUint32(0) !== 2303741511 || u.getUint32(16) > 4096 || u.getUint32(20) > 4096) throw Error("PNG mit maximal 4096 × 4096 Pixeln auswählen.");
  }
  const n = new Image();
  n.src = await new Promise((u, f) => {
    const d = new FileReader();
    d.onload = () => u(String(d.result)), d.onerror = f, d.readAsDataURL(t);
  }), await n.decode();
  const a = document.createElement("canvas");
  a.width = a.height = 80;
  const i = 80 / Math.max(n.naturalWidth, n.naturalHeight), s = n.naturalWidth * i, l = n.naturalHeight * i;
  return a.getContext("2d").drawImage(n, (80 - s) / 2, (80 - l) / 2, s, l), a.toDataURL("image/png").split(",")[1];
}
function qf(e, t, n) {
  const a = { cpu: e.cpuPercent, ram: e.memoryBytes };
  if (n && t > n.time) {
    const i = (t - n.time) / 1e3;
    n.value.networkRxBytes <= e.networkRxBytes && (a.rx = (e.networkRxBytes - n.value.networkRxBytes) / i), n.value.networkTxBytes <= e.networkTxBytes && (a.tx = (e.networkTxBytes - n.value.networkTxBytes) / i);
  }
  return a;
}
function Kf(e, t, n) {
  const a = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map();
  let u = !1, f = 0;
  async function d(T) {
    const A = new AbortController();
    i.set(T, A);
    try {
      const B = await ln(e, "/containers/" + encodeURIComponent(T) + "/stats", A.signal);
      if (A.signal.aborted) return;
      const U = performance.now();
      t(T, qf(B, U, s.get(T))), s.set(T, { time: U, value: B });
    } catch (B) {
      if (A.signal.aborted) return;
      t(T), B instanceof yn && B.status === 401 && (u = !0, n()), B instanceof yn && B.status === 429 && (f = Date.now() + (B.retryAfterMs ?? 15e3));
    } finally {
      i.delete(T), a.has(T) && !A.signal.aborted && l.set(T, Date.now() + 7e3);
    }
  }
  function p() {
    if (!(u || document.hidden || Date.now() < f))
      for (const T of [...a].sort((A, B) => (l.get(A) ?? 0) - (l.get(B) ?? 0))) {
        if (i.size >= 2) return;
        !i.has(T) && (l.get(T) ?? 0) <= Date.now() && d(T);
      }
  }
  let E;
  return {
    show(T) {
      a.add(T), E ??= setInterval(p, 350), p();
    },
    hide(T) {
      a.delete(T), i.get(T)?.abort(), l.delete(T), s.delete(T), a.size || (clearInterval(E), E = void 0);
    },
    close() {
      u = !0, clearInterval(E);
      for (const T of i.values()) T.abort();
    }
  };
}
var Wf = /* @__PURE__ */ _('<div class="sortline"><button class="grip" draggable="true">⠿ Verschieben</button> <button class="mini">↑</button> <button class="mini">↓</button></div>'), Zf = /* @__PURE__ */ _('<img alt=""/>'), Jf = /* @__PURE__ */ hn('<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6M12 7v5l4 2"></path>'), Xf = /* @__PURE__ */ hn('<path d="M12 2 21 7v10l-9 5-9-5V7zM8.5 16V8l7 8V8"></path>'), Qf = /* @__PURE__ */ hn('<path d="M4 21 16 7M7 17l-1-6 7-8q7-3 7 4l-3 5h-4l1 2-4 3z"></path>'), ec = /* @__PURE__ */ hn('<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"></path>'), tc = /* @__PURE__ */ hn('<path d="M9 14c-3 3-6 0-7-7C1 1 7 2 12 4 17 2 23 1 22 7c-1 6-3 10-7 7M9 9v9c0 5 7 5 7-1h-3V9M6 9h1m10 0h1"></path>'), rc = /* @__PURE__ */ hn('<circle cx="12" cy="12" r="10"></circle><ellipse cx="12" cy="12" rx="4" ry="10"></ellipse><path d="M2 12h20"></path>', 1), nc = /* @__PURE__ */ hn('<ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M3 5v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0"></path>', 1), ac = /* @__PURE__ */ hn('<circle cx="12" cy="12" r="10"></circle><path d="M10 7v10l7-5z"></path>', 1), ic = /* @__PURE__ */ hn('<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"></path>'), sc = /* @__PURE__ */ hn('<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><!></svg>'), lc = /* @__PURE__ */ _('<input type="checkbox"/>'), oc = /* @__PURE__ */ _('<button class="mini star" title="Favorit"> </button> <button class="mini"><svg width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M7 3h10l-1 8 3 3v1H5v-1l3-3zM12 15v7"></path></svg></button>', 1), uc = /* @__PURE__ */ _("<button> </button>"), dc = /* @__PURE__ */ _('<div class="tagline"></div>'), fc = /* @__PURE__ */ _('<div class="small mono"> </div>'), cc = /* @__PURE__ */ _('<p class="small mono"> </p> <p class="small muted"> </p> <!>', 1), vc = /* @__PURE__ */ _("<span>CPU <b> </b></span>"), pc = /* @__PURE__ */ _("<span>RAM <b> </b></span>"), _c = /* @__PURE__ */ _('<span title="Empfangen / Senden"> </span>'), hc = /* @__PURE__ */ _('<div class="usage"><!> <!> <!></div>'), gc = /* @__PURE__ */ _('<span class="muted small">WebUI · lokal</span>'), mc = /* @__PURE__ */ _('<a class="launch" target="_blank" rel="noopener noreferrer">WebUI öffnen ↗</a>'), bc = /* @__PURE__ */ _('<span class="badge">Update läuft …</span>'), xc = /* @__PURE__ */ _('<span class="badge">Prüfung läuft …</span>'), Ec = /* @__PURE__ */ _('<span class="badge bad">Update fehlgeschlagen</span>'), wc = /* @__PURE__ */ _('<span class="badge bad">Prüfung fehlgeschlagen</span>'), yc = /* @__PURE__ */ _('<button class="badge warn">Update verfügbar</button>'), kc = /* @__PURE__ */ _('<span class="muted small">✓ Aktuell</span>'), Tc = /* @__PURE__ */ _('<button class="plain">Anpassen</button>'), Rc = /* @__PURE__ */ _('<button class="plain">Updates prüfen</button>'), Cc = /* @__PURE__ */ _('<!> <div class="foot"><!> <!></div> <div><!> <!> <button class="plain"> </button></div>', 1), Ac = /* @__PURE__ */ _('<div class="mono"> </div>'), Ji = /* @__PURE__ */ _("<div> </div>"), Sc = /* @__PURE__ */ _('<button class="btn">Update vorbereiten</button>'), Dc = /* @__PURE__ */ _("<div> </div> <!>", 1), Nc = /* @__PURE__ */ _('<div class="extra muted"><div> </div> <!> <!> <!></div>'), Fc = /* @__PURE__ */ _('<button class="btn">Wiederherstellen</button> <button class="btn danger">Sicherung entfernen</button>', 1), Oc = /* @__PURE__ */ _('<button class="btn">Starten</button>'), Ic = /* @__PURE__ */ _('<button class="btn">Stoppen</button> <button class="btn">Neu starten</button>', 1), vl = /* @__PURE__ */ _('<button class="btn danger">Entfernen</button>'), $c = /* @__PURE__ */ _('<!> <button class="btn">Bearbeiten</button> <button class="btn">Duplizieren</button> <button class="btn">Exportieren</button> <!>', 1), Mc = /* @__PURE__ */ _('<span class="muted">In diesem Status sind keine Aktionen verfügbar.</span>'), zc = /* @__PURE__ */ _('<div class="controls"><!></div>'), Lc = /* @__PURE__ */ _('<p class="small muted">Extern verwaltet · nur Anzeige</p>'), Bc = /* @__PURE__ */ _('<p>Der Container und seine interne Schreibschicht werden endgültig entfernt. Images, Volumes und Host-Ordner bleiben erhalten.</p> <label>Zum Bestätigen den Namen eingeben<input autocomplete="off"/></label>', 1), Pc = /* @__PURE__ */ _('<label>Freier Containername<input maxlength="63"/></label>'), Xi = /* @__PURE__ */ _("<p> </p>"), Vc = /* @__PURE__ */ _("<!> <!> <p>Sichere gemeinsam genutzte App-Daten vor dem Wechsel.</p>", 1), Yc = /* @__PURE__ */ _('<div class="confirm"><strong> </strong> <!> <div class="controls"><button class="btn">Abbrechen</button> <button> </button></div></div>'), pl = /* @__PURE__ */ _("<!> <!> <!>", 1), Uc = /* @__PURE__ */ _('<section><!> <div class="row"><div class="identity"><span class="symbol" aria-hidden="true"><!></span> <div><button class="link" type="button"> </button> <div class="muted subtitle"> </div></div></div> <div class="markers"><!> <!> <span> </span></div></div> <!> <!> <!></section>'), jc = /* @__PURE__ */ _('<p class="muted"> </p>'), Gc = /* @__PURE__ */ _('<button class="btn">Zeitpläne</button>'), _l = /* @__PURE__ */ _('<button class="btn"> </button>'), Hc = /* @__PURE__ */ _('<button class="btn">Startregeln</button>'), qc = /* @__PURE__ */ _('<button class="btn"> </button> <!>', 1), hl = /* @__PURE__ */ _("<option> </option>"), Kc = /* @__PURE__ */ _('<select aria-label="Tag filtern"><option>Alle Tags</option><!></select>'), Wc = /* @__PURE__ */ _('<button class="btn">Ansicht ▾</button> <button class="btn"> </button> <button class="btn">+ Ordner</button>', 1), Zc = /* @__PURE__ */ _('<button class="badge warn"> </button>'), Jc = /* @__PURE__ */ _('<div class="summary muted"><!> </div>'), Aa = /* @__PURE__ */ _('<p class="alert" role="alert"> </p>'), Xc = /* @__PURE__ */ _('<div class="preferences panel"><div class="modes" role="group" aria-label="Darstellung"><button class="tab">Kacheln</button> <button class="tab">Liste</button> <button class="tab">Kompakt</button></div> <div class="modes" role="group" aria-label="Auslastung"><button class="tab">CPU</button> <button class="tab">RAM</button> <button class="tab">Netzwerk</button></div></div>'), Qc = /* @__PURE__ */ _('<button class="btn"><span>●</span> </button>'), ev = /* @__PURE__ */ _('<div class="pins"><strong>Angeheftet</strong> <!></div>'), tv = /* @__PURE__ */ _('<button class="plain fold"> </button>'), rv = /* @__PURE__ */ _('<button class="grip" draggable="true">⠿</button> <button class="mini">↑</button> <button class="mini">↓</button>', 1), nv = /* @__PURE__ */ _('<img alt="" width="24" height="24"/>'), av = /* @__PURE__ */ _('<span class="badge warn"> </span>'), iv = /* @__PURE__ */ _('<button class="plain"> </button>'), sv = /* @__PURE__ */ _('<div><!> <button class="groupname"><span aria-hidden="true"> <!></span> <span class="muted"> </span> <!></button> <!> <button class="plain">Bearbeiten</button></div>'), lv = /* @__PURE__ */ _('<h2>Ohne Ordner <span class="muted"> </span></h2>'), ov = /* @__PURE__ */ _('<div class="tiles"><!></div>'), uv = /* @__PURE__ */ _('<p class="muted">Keine Container</p>'), dv = /* @__PURE__ */ _("<!> <!>", 1), fv = /* @__PURE__ */ _('Keine passenden Container. <button class="btn">Filter löschen</button>', 1), Qi = /* @__PURE__ */ _('<section class="panel"><!></section>'), es = /* @__PURE__ */ _('<button type="button" class="btn"> </button>'), cv = /* @__PURE__ */ _('<div class="picks"></div>'), vv = /* @__PURE__ */ _('<label>Ordnername<input maxlength="48" required=""/></label> <!>', 1), pv = /* @__PURE__ */ _('<p class="muted"> </p> <label>Anzeigename<input maxlength="64"/></label> <label>Ordner<select><option>Ohne Ordner</option><!></select></label> <label>Tags, mit Komma trennen<input placeholder="Privat, LAN, Test"/></label> <div class="picks"></div>', 1), _v = /* @__PURE__ */ _('<div class="picks"><img width="40" height="40" alt="Eigenes Icon"/><button type="button" class="plain">Bild entfernen</button></div>'), hv = /* @__PURE__ */ _('<input type="search" aria-label="Auswahl durchsuchen" placeholder="Auswahl durchsuchen"/>'), gv = /* @__PURE__ */ _('<small class="muted"> </small>'), mv = /* @__PURE__ */ _('<label><input type="checkbox"/> <span> <!><!></span></label>'), bv = /* @__PURE__ */ _('<fieldset><legend> </legend> <!> <div class="members"></div></fieldset>'), xv = /* @__PURE__ */ _('<p class="muted">Beim Auflösen bleiben alle Container unter „Ohne Ordner“ erhalten.</p>'), Ev = /* @__PURE__ */ _('<button type="button" class="btn danger"> </button>'), wv = /* @__PURE__ */ _('<dialog aria-labelledby="edit-title"><form><h2 id="edit-title"> </h2> <!> <label>Eigenes Icon · PNG oder SVG<input type="file" accept="image/png,image/svg+xml"/></label> <!> <label>Symbol<input maxlength="8" placeholder="Automatisch"/></label> <div class="picks"></div> <!> <!> <!> <div class="controls"><!> <button type="button" class="btn">Abbrechen</button> <button class="btn primary">Speichern</button></div></form></dialog>'), yv = /* @__PURE__ */ _('<div class="toolbar"><!> <!> <input type="search" aria-label="Container suchen" placeholder="Name, Image oder Tag suchen"/> <select aria-label="Status filtern"><option> </option><option> </option><option>Inaktiv</option><option> </option><option> </option></select> <!> <!> <!></div> <!> <!> <!> <!> <!> <div></div> <!> <!> <!>', 1), kv = /* @__PURE__ */ _('<p class="muted" role="status">Status wird geladen …</p>'), Tv = /* @__PURE__ */ _('<dl class="kv"><dt>Dienst</dt> <dd role="status"><span> </span></dd> <dt>Engine-Version</dt><dd> </dd> <dt>Docker-Socket</dt><dd class="mono"> </dd> <dt>Plugin-Version</dt><dd> </dd></dl>'), Rv = /* @__PURE__ */ _('<section class="panel"><h2>Docker auf diesem Server</h2> <dl class="kv"><dt>Name</dt><dd> </dd> <dt>Version</dt><dd> </dd> <dt>Speichertreiber</dt><dd> </dd> <dt>Datenverzeichnis</dt><dd class="mono"> </dd> <dt>Container gesamt</dt><dd> </dd></dl></section>'), Cv = /* @__PURE__ */ _('<section class="panel" aria-label="Docker-Status"><div class="bar"><h2>Docker-Engine</h2> <button class="btn" type="button"> </button></div> <!></section> <!>', 1), Av = /* @__PURE__ */ _('<button class="tab"> </button>'), Sv = /* @__PURE__ */ _('<button class="tab">Container & Updates</button>'), Dv = /* @__PURE__ */ _('<div class="submenu"><!> <!></div>'), Nv = /* @__PURE__ */ _('<p class="muted" role="status">Lädt …</p>'), Fv = /* @__PURE__ */ _('<div class="alert" role="alert"><p> </p> <button class="btn" type="button">Erneut versuchen</button></div>'), Ov = /* @__PURE__ */ _('<p class="badge ok" role="status"> </p>'), Iv = /* @__PURE__ */ _('<section class="panel"><h2>Frühere Containerstände</h2> <p class="muted">Die Sicherung enthält den alten Container. Eingebundene Ordner und Volumes werden gemeinsam genutzt. Änderungen an diesen Daten lassen sich hier nicht rückgängig machen.</p></section> <!>', 1), $v = /* @__PURE__ */ _('<p class="muted">Keine Images vorhanden.</p>'), Mv = /* @__PURE__ */ _('<span class="muted">ohne Bezeichnung</span>'), zv = /* @__PURE__ */ _('<span class="badge ok">In Benutzung</span>'), Lv = /* @__PURE__ */ _('<span class="badge muted">Ungenutzt</span>'), Bv = /* @__PURE__ */ _('<tr><td><!><div class="mono muted"> </div></td><td> </td><td> </td><td><!></td></tr>'), Pv = /* @__PURE__ */ _('<div class="table-wrap"><table><thead><tr><th>Bezeichnung</th><th>Größe</th><th>Erstellt</th><th>Verwendung</th></tr></thead><tbody></tbody></table></div>'), Vv = /* @__PURE__ */ _('<div class="confirm"><label> <input/></label> <button class="btn">Abbrechen</button> <button class="btn danger">Entfernen bestätigen</button></div>'), Yv = /* @__PURE__ */ _('<p role="status"> </p>'), Uv = /* @__PURE__ */ _('<h2>Eigenes Bridge-Netzwerk</h2> <p class="muted">Container im selben Netz erreichen sich über ihren Docker-Namen. Neue Ports werden dadurch nicht veröffentlicht.</p> <form class="controls"><label>nx-<input aria-label="Netzwerkname" required="" maxlength="44" placeholder="medien"/></label> <button class="btn">Netzwerk erstellen</button></form> <!> <!> <!>', 1), jv = /* @__PURE__ */ _('<p class="muted">Keine Netzwerke vorhanden.</p>'), Gv = /* @__PURE__ */ _('<span class="muted"> </span>'), Hv = /* @__PURE__ */ _("<div> <!></div>"), qv = /* @__PURE__ */ _('<span class="muted">keine</span>'), Kv = /* @__PURE__ */ _('<tr><td> <div class="mono muted"> </div></td><td> <!></td><td class="mono"></td><td></td></tr>'), Wv = /* @__PURE__ */ _('<div class="table-wrap"><table><thead><tr><th>Name</th><th>Treiber</th><th>Adressbereich</th><th>Container</th></tr></thead><tbody></tbody></table></div>'), Zv = /* @__PURE__ */ _('<section class="panel"><!> <!></section>'), Jv = /* @__PURE__ */ _('<p class="muted">Keine Volumes vorhanden.</p>'), Xv = /* @__PURE__ */ _('<tr><td class="mono"> </td><td> </td><td class="mono"> </td><td> </td><td> </td></tr>'), Qv = /* @__PURE__ */ _('<div class="table-wrap"><table><thead><tr><th>Name</th><th>Treiber</th><th>Pfad auf dem Server</th><th>Größe</th><th>Erstellt</th></tr></thead><tbody></tbody></table></div>'), ep = /* @__PURE__ */ _('<div class="bar"><div class="tabs" role="group" aria-label="Bereiche von Docker"><button>Container</button> <button> </button> <!></div> <button class="btn" type="button"> </button></div> <div class="content"><!></div>', 1);
function tp(e, t) {
  Ha(t, !0);
  const n = [], a = [], i = (h, w = Rl) => {
    var R = xn(), q = ce(R);
    Ve(
      q,
      19,
      w,
      (W) => W.idFull || W.id,
      (W, b, Lt) => {
        const Ze = /* @__PURE__ */ xe(() => de(r(b).name)), Xt = /* @__PURE__ */ xe(() => To(r(b).state)), hr = /* @__PURE__ */ xe(() => r(b).state === "exited" || r(b).state === "created"), yr = /* @__PURE__ */ xe(() => r(b).state === "running" && !r(b).backup ? Ud(r(b).ports, r(b).webUI, location.hostname) : void 0), Ht = /* @__PURE__ */ xe(() => Yd(r(b).image)), mt = /* @__PURE__ */ xe(() => r(b).image.split("@")[0].split("/").pop()?.split(":")[0]);
        var ft = Uc();
        let Qt;
        var $r = x(ft);
        {
          var Mr = (O) => {
            var I = Wf(), $ = x(I), Y = o($, 2), Z = o(Y, 2);
            g(I), k(() => {
              ee($, "aria-label", "Verschieben " + r(b).name), ee(Y, "aria-label", r(b).name + " nach oben"), Y.disabled = r(L) || r(Lt) === 0, ee(Z, "aria-label", r(b).name + " nach unten"), Z.disabled = r(L) || r(Lt) === w().length - 1;
            }), sn("dragstart", $, (me) => dt(me, "card", r(b).name)), sn("dragend", $, Zt), M("click", $, () => Cr("card", r(b).name)), M("click", Y, () => be(r(b).name, r(Ze).folder, r(Lt) - 1)), M("click", Z, () => be(r(b).name, r(Ze).folder, r(Lt) + 1)), c(O, I);
          };
          C($r, (O) => {
            !r(b).backup && r(_e) && !r(st) && O(Mr);
          });
        }
        var zr = o($r, 2), Ar = x(zr), Lr = x(Ar), Jr = x(Lr);
        {
          var Oe = (O) => {
            var I = Zf();
            k(() => ee(I, "src", "data:image/png;base64," + r(Ze).picture)), c(O, I);
          }, je = (O) => {
            var I = Nn();
            k(() => m(I, r(Ze).icon)), c(O, I);
          }, At = (O) => {
            var I = Nn();
            k(($) => m(I, $), [() => cl(r(b).image)]), c(O, I);
          }, er = /* @__PURE__ */ xe(() => !r(b).backup && cl(r(b).image)), lr = (O) => {
            var I = sc(), $ = x(I);
            {
              var Y = (te) => {
                var Le = Jf();
                c(te, Le);
              }, Z = (te) => {
                var Le = Xf();
                c(te, Le);
              }, me = (te) => {
                var Le = Qf();
                c(te, Le);
              }, Ie = (te) => {
                var Le = ec();
                c(te, Le);
              }, Be = (te) => {
                var Le = tc();
                c(te, Le);
              }, $t = (te) => {
                var Le = rc();
                Fn(2), c(te, Le);
              }, $e = (te) => {
                var Le = nc();
                Fn(), c(te, Le);
              }, Se = (te) => {
                var Le = ac();
                Fn(), c(te, Le);
              }, Pe = (te) => {
                var Le = ic();
                c(te, Le);
              };
              C($, (te) => {
                r(b).backup ? te(Y) : r(mt) === "nginx" ? te(Z, 1) : r(mt) === "httpd" ? te(me, 2) : r(mt) === "redis" ? te(Ie, 3) : r(mt) === "postgres" ? te(Be, 4) : r(Ht) === "web" ? te($t, 5) : r(Ht) === "database" ? te($e, 6) : r(Ht) === "media" ? te(Se, 7) : te(Pe, -1);
              });
            }
            g(I), c(O, I);
          };
          C(Jr, (O) => {
            r(Ze).picture && !r(b).backup ? O(Oe) : r(Ze).icon && !r(b).backup ? O(je, 1) : r(er) ? O(At, 2) : O(lr, -1);
          });
        }
        g(Lr);
        var Qe = o(Lr, 2), Je = x(Qe), lt = y(Je, !0), St = o(Je, 2), Ne = y(St, !0);
        g(Qe), g(Ar);
        var ze = o(Ar, 2), ot = x(ze);
        {
          var Dt = (O) => {
            var I = lc();
            ur(I);
            var $;
            k(() => {
              ee(I, "aria-label", "Auswählen " + r(b).name), $ !== ($ = r(b).idFull) && (I.value = (I.__value = $) ?? "");
            }), hs(
              n,
              [],
              I,
              () => (r(b).idFull, r(Kr)),
              (Y) => v(Kr, Y)
            ), c(O, I);
          };
          C(ot, (O) => {
            r(qr) && r(b).managed && !r(b).backup && O(Dt);
          });
        }
        var Bt = o(ot, 2);
        {
          var gr = (O) => {
            var I = oc(), $ = ce(I), Y = y($, !0), Z = o($, 2), me = y(Z);
            k(() => {
              ee($, "aria-label", "Favorit " + r(b).name), ee($, "aria-pressed", !!r(Ze).favorite), $.disabled = r(L), m(Y, r(Ze).favorite ? "★" : "☆"), ee(Z, "title", r(Ze).pinned ? "Lösen" : "Anheften"), ee(Z, "aria-label", "Anheften " + r(b).name), ee(Z, "aria-pressed", !!r(Ze).pinned), Z.disabled = r(L), ee(me, "fill", r(Ze).pinned ? "currentColor" : "none");
            }), M("click", $, () => we(r(b).name, "favorite")), M("click", Z, () => we(r(b).name, "pinned")), c(O, I);
          };
          C(Bt, (O) => {
            r(V) && !r(b).backup && O(gr);
          });
        }
        var or = o(Bt, 2), Br = y(or, !0);
        g(ze), g(zr);
        var Sr = o(zr, 2);
        {
          var mr = (O) => {
            var I = dc();
            Ve(I, 21, () => r(Ze).tags, vt, ($, Y) => {
              var Z = uc(), me = y(Z);
              k(() => {
                ee(Z, "aria-pressed", r(ge) === r(Y)), m(me, `#${r(Y) ?? ""}`);
              }), M("click", Z, () => v(ge, r(ge) === r(Y) ? "" : r(Y), !0)), c($, Z);
            }), g(I), c(O, I);
          };
          C(Sr, (O) => {
            !r(b).backup && r(Ze).tags.length && O(mr);
          });
        }
        var et = o(Sr, 2);
        {
          var Ut = (O) => {
            var I = cc(), $ = ce(I), Y = y($), Z = o($, 2), me = y(Z, !0), Ie = o(Z, 2);
            Ve(Ie, 17, () => r(b).mounts ?? [], vt, (Be, $t) => {
              var $e = fc(), Se = y($e);
              k(() => m(Se, `${(r($t).name || r($t).source) ?? ""} → ${r($t).destination ?? ""}`)), c(Be, $e);
            }), k(
              (Be) => {
                m(Y, `${r(b).name ?? ""} · Container erstellt ${Be ?? ""}`), m(me, r(b).original ? "Ursprüngliche Neustartregel · " + r(b).originalPolicy : "Ältere Sicherung ohne ursprünglichen Namen und Neustartregel.");
              },
              [() => li(r(b).created)]
            ), c(O, I);
          }, z = (O) => {
            var I = Cc(), $ = ce(I);
            {
              var Y = (pe) => {
                const fe = /* @__PURE__ */ xe(() => r(Ae)[r(b).idFull]);
                var bt = hc(), Nt = x(bt);
                {
                  var nr = (re) => {
                    var Re = vc(), ct = o(x(Re)), le = y(ct, !0);
                    g(Re), k((oe) => m(le, oe), [() => r(fe) ? si(r(fe).cpu) : "–"]), c(re, Re);
                  };
                  C(Nt, (re) => {
                    r(F).cpu && re(nr);
                  });
                }
                var ie = o(Nt, 2);
                {
                  var se = (re) => {
                    var Re = pc(), ct = o(x(Re)), le = y(ct, !0);
                    g(Re), k((oe) => m(le, oe), [() => r(fe) ? on(r(fe).ram) : "–"]), c(re, Re);
                  };
                  C(ie, (re) => {
                    r(F).ram && re(se);
                  });
                }
                var X = o(ie, 2);
                {
                  var H = (re) => {
                    var Re = _c(), ct = y(Re);
                    k((le, oe) => m(ct, `↓ ${le ?? ""} ↑ ${oe ?? ""}`), [
                      () => r(fe)?.rx != null ? on(r(fe).rx) + "/s" : "–",
                      () => r(fe)?.tx != null ? on(r(fe).tx) + "/s" : "–"
                    ]), c(re, Re);
                  };
                  C(X, (re) => {
                    r(F).network && re(H);
                  });
                }
                g(bt), Ca(bt, (re, Re) => G?.(re, Re), () => r(b).idFull), c(pe, bt);
              };
              C($, (pe) => {
                r(vr) && r(b).state === "running" && pe(Y);
              });
            }
            var Z = o($, 2), me = x(Z);
            {
              var Ie = (pe) => {
                var fe = gc();
                k(() => ee(fe, "title", r(yr).url)), c(pe, fe);
              }, Be = (pe) => {
                var fe = mc();
                k(() => ee(fe, "href", r(yr).url)), c(pe, fe);
              };
              C(me, (pe) => {
                r(yr)?.local ? pe(Ie) : r(yr) && pe(Be, 1);
              });
            }
            var $t = o(me, 2);
            {
              var $e = (pe) => {
                const fe = /* @__PURE__ */ xe(() => r(He)?.results[r(b).idFull]);
                var bt = xn(), Nt = ce(bt);
                {
                  var nr = (le) => {
                    var oe = bc();
                    c(le, oe);
                  }, ie = (le) => {
                    var oe = xc();
                    c(le, oe);
                  }, se = /* @__PURE__ */ xe(() => r(He)?.busy && (!r(He).only || r(He).only.split(",").includes(r(b).idFull))), X = (le) => {
                    var oe = Ec();
                    c(le, oe);
                  }, H = (le) => {
                    var oe = wc();
                    c(le, oe);
                  }, re = (le) => {
                    var oe = yc();
                    k(() => oe.disabled = r(ye) || !!r(He)?.installing), M("click", oe, () => Zr(r(b), "update")), c(le, oe);
                  }, Re = /* @__PURE__ */ xe(() => Sn(r(fe))), ct = (le) => {
                    var oe = kc();
                    k((xt) => ee(oe, "title", xt), [() => _a(r(fe).checked)]), c(le, oe);
                  };
                  C(Nt, (le) => {
                    r(He)?.installing === r(b).idFull ? le(nr) : r(se) ? le(ie, 1) : r(He)?.failed?.[r(b).idFull] ? le(X, 2) : r(fe)?.error ? le(H, 3) : r(Re) ? le(re, 4) : r(fe) && le(ct, 5);
                  });
                }
                c(pe, bt);
              };
              C($t, (pe) => {
                A() && r(b).managed && pe($e);
              });
            }
            g(Z);
            var Se = o(Z, 2);
            let Pe;
            var te = x(Se);
            {
              var Le = (pe) => {
                var fe = Tc();
                k(() => {
                  fe.disabled = r(L), ee(fe, "aria-label", "Anpassen " + r(b).name);
                }), M("click", fe, () => Cr("card", r(b).name)), c(pe, fe);
              };
              C(te, (pe) => {
                r(V) && pe(Le);
              });
            }
            var kr = o(te, 2);
            {
              var jt = (pe) => {
                var fe = Rc();
                k(() => {
                  fe.disabled = r(ye) || r(ta) || r(He)?.busy || r(He)?.installing === r(b).idFull, ee(fe, "aria-label", "Updates prüfen für " + r(b).name);
                }), M("click", fe, () => Gn(r(b).idFull)), c(pe, fe);
              };
              C(kr, (pe) => {
                A() && r(b).managed && pe(jt);
              });
            }
            var Mt = o(kr, 2), yt = y(Mt);
            g(Se), k(() => {
              Pe = Yr(Se, 1, "tools", null, Pe, { opened: r(Ge) === r(b).idFull }), ee(Mt, "aria-label", "Aktionen " + r(b).name), ee(Mt, "aria-expanded", r(Ge) === r(b).idFull), Mt.disabled = r(ye), m(yt, `Aktionen ${r(Ge) === r(b).idFull ? "▴" : "▾"}`);
            }), M("click", Mt, () => {
              v(gt, void 0), v(Ge, r(Ge) === r(b).idFull ? "" : r(b).idFull, !0);
            }), c(O, I);
          };
          C(et, (O) => {
            r(b).backup ? O(Ut) : O(z, -1);
          });
        }
        var S = o(et, 2);
        {
          var J = (O) => {
            var I = pl(), $ = ce(I);
            {
              var Y = ($e) => {
                var Se = Nc(), Pe = x(Se), te = y(Pe, !0), Le = o(Pe, 2);
                Ve(
                  Le,
                  17,
                  () => r(b).ports ?? [],
                  vt,
                  (yt, pe) => {
                    var fe = Ac(), bt = y(fe, !0);
                    k((Nt) => m(bt, Nt), [() => Ro(r(pe))]), c(yt, fe);
                  },
                  (yt) => {
                    Fn();
                    var pe = Nn("Keine Ports");
                    c(yt, pe);
                  }
                );
                var kr = o(Le, 2);
                Ve(kr, 17, () => r(b).networks ?? [], vt, (yt, pe) => {
                  var fe = Ji(), bt = y(fe);
                  k(() => m(bt, `${r(pe).name ?? ""} · ${(r(pe).ip || "–") ?? ""}`)), c(yt, fe);
                });
                var jt = o(kr, 2);
                {
                  var Mt = (yt) => {
                    const pe = /* @__PURE__ */ xe(() => r(He)?.results[r(b).idFull]);
                    var fe = Dc(), bt = ce(fe), Nt = y(bt, !0), nr = o(bt, 2);
                    {
                      var ie = (X) => {
                        var H = Sc();
                        k(() => H.disabled = r(ye) || r(He)?.busy || !!r(He)?.installing), M("click", H, () => Zr(r(b), "update")), c(X, H);
                      }, se = /* @__PURE__ */ xe(() => Sn(r(pe)));
                      C(nr, (X) => {
                        r(se) && X(ie);
                      });
                    }
                    k((X) => m(Nt, X), [
                      () => r(pe)?.error || (r(pe) ? "Geprüft · " + _a(r(pe).checked) : "Noch nicht geprüft")
                    ]), c(yt, fe);
                  };
                  C(jt, (yt) => {
                    A() && r(b).managed && yt(Mt);
                  });
                }
                g(Se), k(() => m(te, r(b).status)), c($e, Se);
              };
              C($, ($e) => {
                r(b).backup || $e(Y);
              });
            }
            var Z = o($, 2);
            {
              var me = ($e) => {
                var Se = zc(), Pe = x(Se);
                {
                  var te = (jt) => {
                    var Mt = Fc(), yt = ce(Mt), pe = o(yt, 2);
                    k(() => {
                      yt.disabled = r(ye), pe.disabled = r(ye);
                    }), M("click", yt, () => Dn(r(b), "restore")), M("click", pe, () => Dn(r(b), "discard")), c(jt, Mt);
                  }, Le = (jt) => {
                    var Mt = $c(), yt = ce(Mt);
                    {
                      var pe = (X) => {
                        var H = Oc();
                        k(() => H.disabled = r(ye)), M("click", H, () => Zr(r(b), "start")), c(X, H);
                      }, fe = (X) => {
                        var H = Ic(), re = ce(H), Re = o(re, 2);
                        k(() => {
                          re.disabled = r(ye), Re.disabled = r(ye);
                        }), M("click", re, () => Dn(r(b), "stop")), M("click", Re, () => Dn(r(b), "restart")), c(X, H);
                      };
                      C(yt, (X) => {
                        r(hr) ? X(pe) : X(fe, -1);
                      });
                    }
                    var bt = o(yt, 2), Nt = o(bt, 2), nr = o(Nt, 2), ie = o(nr, 2);
                    {
                      var se = (X) => {
                        var H = vl();
                        k(() => H.disabled = r(ye)), M("click", H, () => Dn(r(b), "remove")), c(X, H);
                      };
                      C(ie, (X) => {
                        r(hr) && X(se);
                      });
                    }
                    k(() => {
                      bt.disabled = r(ye), Nt.disabled = r(ye), nr.disabled = r(ye);
                    }), M("click", bt, () => Zr(r(b), "edit")), M("click", Nt, () => Zr(r(b), "duplicate")), M("click", nr, () => Zr(r(b), "export")), c(jt, Mt);
                  }, kr = (jt) => {
                    var Mt = Mc();
                    c(jt, Mt);
                  };
                  C(Pe, (jt) => {
                    r(b).backup && r(hr) ? jt(te) : !r(b).backup && (r(hr) || r(b).state === "running") ? jt(Le, 1) : jt(kr, -1);
                  });
                }
                g(Se), c($e, Se);
              }, Ie = ($e) => {
                var Se = Lc();
                c($e, Se);
              };
              C(Z, ($e) => {
                T() && r(b).managed && r(b).idFull ? $e(me) : T() && $e(Ie, 1);
              });
            }
            var Be = o(Z, 2);
            {
              var $t = ($e) => {
                const Se = /* @__PURE__ */ xe(() => r(gt).action), Pe = /* @__PURE__ */ xe(() => r(Se) === "remove" || r(Se) === "discard");
                var te = Yc(), Le = x(te), kr = y(Le), jt = o(Le, 2);
                {
                  var Mt = (se) => {
                    var X = Bc(), H = o(ce(X), 2), re = o(x(H));
                    ur(re), g(H), k(() => re.disabled = r(ye)), Dr(re, () => r(pr), (Re) => v(pr, Re)), c(se, X);
                  }, yt = (se) => {
                    var X = Vc(), H = ce(X);
                    {
                      var re = (oe) => {
                        var xt = Pc(), qt = o(x(xt));
                        ur(qt), g(xt), k(() => qt.disabled = r(ye)), Dr(qt, () => r(_r), (Pr) => v(_r, Pr)), c(oe, xt);
                      };
                      C(H, (oe) => {
                        r(b).original || oe(re);
                      });
                    }
                    var Re = o(H, 2);
                    {
                      var ct = (oe) => {
                        var xt = Xi(), qt = y(xt);
                        k(() => m(qt, `Der aktuelle Container „${r(_r) ?? ""}“ wird selbst zur Sicherung. ${r(gt).current.state === "running" ? "Kurze Unterbrechung beim Wechsel. Der alte Stand wird gestartet." : "Der wiederhergestellte Container bleibt gestoppt."}`)), c(oe, xt);
                      }, le = (oe) => {
                        var xt = Xi(), qt = y(xt);
                        k(() => m(qt, `Der Container wird unter „${r(_r) ?? ""}“ ohne sofortigen Start wiederhergestellt.`)), c(oe, xt);
                      };
                      C(Re, (oe) => {
                        r(gt).current ? oe(ct) : oe(le, -1);
                      });
                    }
                    Fn(2), c(se, X);
                  }, pe = (se) => {
                    var X = Xi(), H = y(X);
                    k(() => m(H, `Die Anwendung wird ${r(Se) === "restart" ? "kurz unterbrochen und neu gestartet" : "bis zum nächsten Start angehalten"}.`)), c(se, X);
                  };
                  C(jt, (se) => {
                    r(Pe) ? se(Mt) : r(Se) === "restore" ? se(yt, 1) : se(pe, -1);
                  });
                }
                var fe = o(jt, 2), bt = x(fe), Nt = o(bt, 2);
                let nr;
                var ie = y(Nt, !0);
                g(fe), g(te), k(
                  (se) => {
                    m(kr, `${ha[r(Se)] ?? ""} · ${r(b).name ?? ""}`), bt.disabled = r(ye), nr = Yr(Nt, 1, "btn", null, nr, { danger: r(Pe) }), Nt.disabled = se, m(ie, r(ye) ? "Bitte warten …" : ha[r(Se)] + " bestätigen");
                  },
                  [
                    () => r(ye) || r(Pe) && r(pr) !== r(b).name || r(Se) === "restore" && !r(_r).trim()
                  ]
                ), M("click", bt, () => v(gt, void 0)), M("click", Nt, () => Zr(r(b), r(Se))), c($e, te);
              };
              C(Be, ($e) => {
                r(gt)?.id === r(b).idFull && $e($t);
              });
            }
            c(O, I);
          };
          C(S, (O) => {
            (r(b).backup || r(Ge) === r(b).idFull) && O(J);
          });
        }
        g(ft), Ca(ft, (O, I) => Jt?.(O, I), () => ({ folder: r(Ze).folder, name: r(b).name })), k(
          (O) => {
            Qt = Yr(ft, 1, "panel app-row", null, Qt, {
              target: r(Ft) === "card:" + r(b).name,
              tile: !r(b).backup
            }), ee(ft, "aria-label", r(b).name), ee(Je, "title", (r(Ze).alias ? r(Ze).alias + " · " : "") + r(b).name + " · " + r(b).image), Je.disabled = r(ye), ee(Je, "data-id", r(b).idFull || r(b).id), m(lt, r(b).original || r(Ze).alias || r(b).name), ee(St, "title", r(b).image), m(Ne, O), Yr(or, 1, `badge ${r(Xt).tone ?? ""}`), ee(or, "title", r(b).status), m(Br, r(Xt).label);
          },
          [
            () => r(Ze).alias ? r(b).name : r(He)?.results[r(b).idFull]?.image?.replace("library/", "") || r(b).image.split("@")[0].replace("docker.io/library/", "")
          ]
        ), M("click", Je, () => Ea(r(b))), c(W, ft);
      },
      (W) => {
        var b = jc(), Lt = y(b, !0);
        k(() => m(Lt, r(ve) === "backups" ? "Noch keine Sicherungen vorhanden." : "Keine Container vorhanden.")), c(W, b);
      }
    ), c(h, R);
  }, s = (h) => {
    var w = yv(), R = ce(w), q = x(R);
    {
      var W = (z) => {
        var S = Gc();
        M("click", S, () => v(
          Un,
          r(qr) ? r(gn).filter((J) => r(Kr).includes(J.idFull)) : [],
          !0
        )), c(z, S);
      };
      C(q, (z) => {
        l() && z(W);
      });
    }
    var b = o(q, 2);
    {
      var Lt = (z) => {
        var S = qc(), J = ce(S), O = y(J, !0), I = o(J, 2);
        {
          var $ = (Z) => {
            var me = _l(), Ie = y(me);
            k(() => {
              me.disabled = !r(Kr).length, m(Ie, `Aktionen (${r(Kr).length ?? ""})`);
            }), M("click", me, () => pa(r(gn).filter((Be) => r(Kr).includes(Be.idFull)))), c(Z, me);
          }, Y = (Z) => {
            var me = Hc();
            M("click", me, () => pa(r(gn), !0)), c(Z, me);
          };
          C(I, (Z) => {
            r(qr) ? Z($) : Z(Y, -1);
          });
        }
        k(() => {
          ee(J, "aria-pressed", r(qr)), m(O, r(qr) ? "Auswahl beenden" : "Auswählen");
        }), M("click", J, () => {
          v(qr, !r(qr)), v(Kr, [], !0);
        }), c(z, S);
      };
      C(b, (z) => {
        f() && r(gn).length && z(Lt);
      });
    }
    var Ze = o(b, 2);
    ur(Ze);
    var Xt = o(Ze, 2), hr = x(Xt), yr = y(hr);
    hr.value = hr.__value = "";
    var Ht = o(hr), mt = y(Ht);
    Ht.value = Ht.__value = "running";
    var ft = o(Ht);
    ft.value = ft.__value = "other";
    var Qt = o(ft), $r = y(Qt);
    Qt.value = Qt.__value = "favorites";
    var Mr = o(Qt), zr = y(Mr);
    Mr.value = Mr.__value = "updates", g(Xt), En(Xt);
    var Ar = o(Xt, 2);
    {
      var Lr = (z) => {
        var S = Kc(), J = x(S);
        J.value = J.__value = "";
        var O = o(J);
        Ve(O, 17, () => r(Ir), vt, (I, $) => {
          var Y = hl(), Z = y(Y, !0), me = {};
          k(() => {
            m(Z, r($)), me !== (me = r($)) && (Y.value = (Y.__value = me) ?? "");
          }), c(I, Y);
        }), g(S), En(S), wn(S, () => r(ge), (I) => v(ge, I)), c(z, S);
      };
      C(Ar, (z) => {
        r(Ir).length && z(Lr);
      });
    }
    var Jr = o(Ar, 2);
    {
      var Oe = (z) => {
        var S = Wc(), J = ce(S), O = o(J, 2), I = y(O, !0), $ = o(O, 2);
        k(() => {
          ee(J, "aria-expanded", r(Te)), ee(O, "aria-pressed", r(_e)), O.disabled = r(L) || r(st) && !r(_e), m(I, r(_e) ? "Fertig" : "Sortieren"), $.disabled = r(L);
        }), M("click", J, () => v(Te, !r(Te))), M("click", O, () => {
          v(_e, !r(_e)), Zt();
        }), M("click", $, () => Cr("folder")), c(z, S);
      };
      C(Jr, (z) => {
        r(V) && z(Oe);
      });
    }
    var je = o(Jr, 2);
    {
      var At = (z) => {
        var S = _l(), J = y(S, !0);
        k(() => {
          S.disabled = r(ye) || r(ta) || r(He)?.busy || !r(gn).length, m(J, r(He)?.busy && !r(He).only ? "Prüfung läuft …" : "Alle Updates prüfen");
        }), M("click", S, () => Gn("")), c(z, S);
      };
      C(je, (z) => {
        A() && z(At);
      });
    }
    g(R);
    var er = o(R, 2);
    {
      var lr = (z) => {
        var S = Jc(), J = x(S);
        {
          var O = ($) => {
            var Y = Zc(), Z = y(Y);
            k(() => m(Z, `${r(jn) ?? ""} ${r(jn) === 1 ? "Container-Update" : "Container-Updates"}`)), M("click", Y, () => {
              v(Me, "updates"), v(Tt, v(ge, ""), !0);
            }), c($, Y);
          };
          C(J, ($) => {
            r(jn) && $(O);
          });
        }
        var I = o(J);
        g(S), k(($) => m(I, ` ${$ ?? ""}`), [
          () => r(He)?.last ? "Letzte Gesamtprüfung · " + _a(r(He).last) : ""
        ]), c(z, S);
      };
      C(er, (z) => {
        A() && (r(jn) || r(He)?.last) && z(lr);
      });
    }
    var Qe = o(er, 2);
    {
      var Je = (z) => {
        var S = Aa(), J = y(S, !0);
        k(() => m(J, r(Ce) || r(Rn) || r(He)?.error)), c(z, S);
      };
      C(Qe, (z) => {
        (r(Ce) || r(Rn) || r(He)?.error) && z(Je);
      });
    }
    var lt = o(Qe, 2);
    {
      var St = (z) => {
        var S = Xc(), J = x(S), O = x(J), I = o(O, 2), $ = o(I, 2);
        g(J);
        var Y = o(J, 2), Z = x(Y), me = o(Z, 2), Ie = o(me, 2);
        g(Y), g(S), k(() => {
          O.disabled = r(L), ee(O, "aria-pressed", !r(F).mode || r(F).mode === "tiles"), I.disabled = r(L), ee(I, "aria-pressed", r(F).mode === "list"), $.disabled = r(L), ee($, "aria-pressed", r(F).mode === "compact"), Z.disabled = r(L), ee(Z, "aria-pressed", !!r(F).cpu), me.disabled = r(L), ee(me, "aria-pressed", !!r(F).ram), Ie.disabled = r(L), ee(Ie, "aria-pressed", !!r(F).network);
        }), M("click", O, () => ae("tiles")), M("click", I, () => ae("list")), M("click", $, () => ae("compact")), M("click", Z, () => K("cpu")), M("click", me, () => K("ram")), M("click", Ie, () => K("network")), c(z, S);
      };
      C(lt, (z) => {
        r(Te) && z(St);
      });
    }
    var Ne = o(lt, 2);
    {
      var ze = (z) => {
        var S = ev(), J = o(x(S), 2);
        Ve(J, 17, () => r(cr), vt, (O, I) => {
          const $ = /* @__PURE__ */ xe(() => de(r(I).name));
          var Y = Qc(), Z = x(Y);
          let me;
          var Ie = o(Z);
          g(Y), k(() => {
            Y.disabled = r(ye), ee(Y, "title", r(I).name), me = Yr(Z, 1, "", null, me, { online: r(I).state === "running" }), m(Ie, ` ${(r($).alias || r(I).name) ?? ""}`);
          }), M("click", Y, () => Ea(r(I))), c(O, Y);
        }), g(S), c(z, S);
      };
      C(Ne, (z) => {
        r(cr).length && !r(st) && z(ze);
      });
    }
    var ot = o(Ne, 2);
    {
      var Dt = (z) => {
        var S = tv(), J = y(S, !0);
        k(() => {
          S.disabled = r(L), m(J, r(Rr) ? "Alle aufklappen" : "Alle zuklappen");
        }), M("click", S, j), c(z, S);
      };
      C(ot, (z) => {
        r(F).folders.length > 1 && !r(st) && z(Dt);
      });
    }
    var Bt = o(ot, 2);
    let gr;
    Ve(
      Bt,
      23,
      () => r(Er),
      (z) => z.name,
      (z, S, J) => {
        var O = dv(), I = ce(O);
        {
          var $ = (Ie) => {
            var Be = sv();
            let $t;
            var $e = x(Be);
            {
              var Se = (H) => {
                var re = rv(), Re = ce(re), ct = o(Re, 2), le = o(ct, 2);
                k(() => {
                  ee(Re, "aria-label", "Verschieben Ordner " + r(S).name), ct.disabled = r(L) || r(J) === 0, ee(ct, "aria-label", "Ordner " + r(S).name + " nach oben"), le.disabled = r(L) || r(J) >= r(F).folders.length - 1, ee(le, "aria-label", "Ordner " + r(S).name + " nach unten");
                }), sn("dragstart", Re, (oe) => dt(oe, "folder", r(S).name)), sn("dragend", Re, Zt), M("click", Re, () => Cr("folder", r(S).name)), M("click", ct, () => it(r(S).name, r(J) - 1)), M("click", le, () => it(r(S).name, r(J) + 1)), c(H, re);
              };
              C($e, (H) => {
                r(_e) && !r(st) && H(Se);
              });
            }
            var Pe = o($e, 2), te = x(Pe), Le = x(te), kr = o(Le);
            {
              var jt = (H) => {
                var re = nv();
                k(() => ee(re, "src", "data:image/png;base64," + r(S).picture)), c(H, re);
              }, Mt = (H) => {
                var re = Nn();
                k(() => m(re, r(S).icon || "📁")), c(H, re);
              };
              C(kr, (H) => {
                r(S).picture ? H(jt) : H(Mt, -1);
              });
            }
            g(te);
            var yt = o(te), pe = o(yt), fe = y(pe, !0), bt = o(pe, 2);
            {
              var Nt = (H) => {
                var re = av(), Re = y(re);
                k(() => m(Re, `${r(S).count ?? ""} ${r(S).count === 1 ? "Update" : "Updates"}`)), c(H, re);
              };
              C(bt, (H) => {
                r(S).count && H(Nt);
              });
            }
            g(Pe);
            var nr = o(Pe, 2);
            {
              var ie = (H) => {
                var re = iv(), Re = y(re, !0);
                k(() => {
                  ee(re, "aria-label", "Aktionen " + r(S).name), m(Re, r(st) ? "Treffer" : "Aktionen");
                }), M("click", re, () => pa(r(S).list)), c(H, re);
              }, se = /* @__PURE__ */ xe(() => f() && r(S).list.some((H) => H.managed && !H.backup));
              C(nr, (H) => {
                r(se) && H(ie);
              });
            }
            var X = o(nr, 2);
            g(Be), Ca(Be, (H, re) => Jt?.(H, re), () => ({ folder: r(S).name })), k(() => {
              $t = Yr(Be, 1, "groupbar", null, $t, { target: r(Ft) === "folder:" + r(S).name }), Pe.disabled = r(L) || r(st), ee(Pe, "aria-expanded", !r(S).closed || r(st)), m(Le, `${r(S).closed && !r(st) ? "▸" : "▾"} `), m(yt, ` ${r(S).name ?? ""} `), m(fe, r(S).list.length), X.disabled = r(L), ee(X, "aria-label", "Ordner bearbeiten " + r(S).name);
            }), M("click", Pe, () => Ni(r(S).name)), M("click", X, () => Cr("folder", r(S).name)), c(Ie, Be);
          }, Y = (Ie) => {
            var Be = lv();
            let $t;
            var $e = o(x(Be)), Se = y($e, !0);
            g(Be), Ca(Be, (Pe, te) => Jt?.(Pe, te), () => ({ folder: "" })), k(() => {
              $t = Yr(Be, 1, "groupbar", null, $t, { target: r(Ft) === "folder:" }), m(Se, r(S).list.length);
            }), c(Ie, Be);
          };
          C(I, (Ie) => {
            r(S).name ? Ie($) : r(F).folders.length && Ie(Y, 1);
          });
        }
        var Z = o(I, 2);
        {
          var me = (Ie) => {
            var Be = xn(), $t = ce(Be);
            {
              var $e = (Pe) => {
                var te = ov(), Le = x(te);
                i(Le, () => r(S).list), g(te), c(Pe, te);
              }, Se = (Pe) => {
                var te = uv();
                c(Pe, te);
              };
              C($t, (Pe) => {
                r(S).list.length ? Pe($e) : Pe(Se, -1);
              });
            }
            c(Ie, Be);
          };
          C(Z, (Ie) => {
            (!r(S).closed || r(st)) && Ie(me);
          });
        }
        c(z, O);
      },
      (z) => {
        var S = Qi(), J = x(S);
        {
          var O = ($) => {
            var Y = fv(), Z = o(ce(Y));
            M("click", Z, () => v(Tt, v(ge, v(Me, ""), !0), !0)), c($, Y);
          }, I = ($) => {
            var Y = Nn("Keine Container vorhanden.");
            c($, Y);
          };
          C(J, ($) => {
            r(st) ? $(O) : $(I, -1);
          });
        }
        g(S), c(z, S);
      }
    ), g(Bt);
    var or = o(Bt, 2);
    {
      var Br = (z) => {
        Co(z, {
          get call() {
            return l();
          },
          get items() {
            return r(gn);
          },
          get initial() {
            return r(Un);
          },
          close: () => v(Un, void 0)
        });
      };
      C(or, (z) => {
        r(Un) && l() && z(Br);
      });
    }
    var Sr = o(or, 2);
    {
      var mr = (z) => {
        Ao(z, {
          schedule: () => {
            v(Un, r(An), !0), v(An, void 0);
          },
          get items() {
            return r(An);
          },
          get edit() {
            return r(va);
          },
          get call() {
            return f();
          },
          check: Gn,
          close: (S, J) => {
            v(An, void 0), J && (v(Cn, J, !0), v(It, "")), S && (v(rr, S, !0), v(qr, !1), v(Kr, [], !0), jr(ht));
          }
        });
      };
      C(Sr, (z) => {
        r(An) && f() && z(mr);
      });
    }
    var et = o(Sr, 2);
    {
      var Ut = (z) => {
        var S = wv(), J = x(S), O = x(J), I = y(O, !0), $ = o(O, 2);
        {
          var Y = (ie) => {
            var se = vv(), X = ce(se), H = o(x(X));
            ur(H), g(X);
            var re = o(X, 2);
            {
              var Re = (ct) => {
                var le = cv();
                Ve(le, 21, () => D, vt, (oe, xt) => {
                  var qt = es(), Pr = y(qt);
                  k(() => m(Pr, `${r(xt)[1] ?? ""} ${r(xt)[0] ?? ""}`)), M("click", qt, () => {
                    v(qe, r(xt)[0], !0), v(Rt, r(xt)[1], !0), v(P, "");
                  }), c(oe, qt);
                }), g(le), c(ct, le);
              };
              C(re, (ct) => {
                r(ke) || ct(Re);
              });
            }
            Dr(H, () => r(qe), (ct) => v(qe, ct)), c(ie, se);
          }, Z = (ie) => {
            var se = pv(), X = ce(se), H = y(X), re = o(X, 2), Re = o(x(re));
            ur(Re), g(re);
            var ct = o(re, 2), le = o(x(ct)), oe = x(le);
            oe.value = oe.__value = "";
            var xt = o(oe);
            Ve(xt, 17, () => r(F).folders, vt, (Vr, an) => {
              var Xr = hl(), wa = y(Xr), ya = {};
              k(() => {
                m(wa, `${r(an).icon ?? ""} ${r(an).name ?? ""}`), ya !== (ya = r(an).name) && (Xr.value = (Xr.__value = ya) ?? "");
              }), c(Vr, Xr);
            }), g(le), En(le), g(ct);
            var qt = o(ct, 2), Pr = o(x(qt));
            ur(Pr), g(qt);
            var ra = o(qt, 2);
            Ve(ra, 21, () => r(Ir).slice(0, 12), vt, (Vr, an) => {
              var Xr = es(), wa = y(Xr, !0);
              k(() => m(wa, r(an))), M("click", Xr, () => v(Kt, r(Kt) ? r(Kt) + ", " + r(an) : r(an), !0)), c(Vr, Xr);
            }), g(ra), k(() => {
              m(H, `Docker-Name · ${r(ke) ?? ""}`), ee(Re, "placeholder", r(ke));
            }), Dr(Re, () => r(qe), (Vr) => v(qe, Vr)), wn(le, () => r(Ct), (Vr) => v(Ct, Vr)), Dr(Pr, () => r(Kt), (Vr) => v(Kt, Vr)), c(ie, se);
          };
          C($, (ie) => {
            r(tt) === "folder" ? ie(Y) : ie(Z, -1);
          });
        }
        var me = o($, 2), Ie = o(x(me));
        g(me);
        var Be = o(me, 2);
        {
          var $t = (ie) => {
            var se = _v(), X = x(se), H = o(X);
            g(se), k(() => ee(X, "src", "data:image/png;base64," + r(P))), M("click", H, () => v(P, "")), c(ie, se);
          };
          C(Be, (ie) => {
            r(P) && ie($t);
          });
        }
        var $e = o(Be, 2), Se = o(x($e));
        ur(Se), g($e);
        var Pe = o($e, 2);
        Ve(Pe, 21, () => ue, vt, (ie, se) => {
          var X = es(), H = y(X, !0);
          k(() => {
            ee(X, "aria-pressed", r(Rt) === r(se)), m(H, r(se));
          }), M("click", X, () => {
            v(P, ""), v(Rt, r(Rt) === r(se) ? "" : r(se), !0);
          }), c(ie, X);
        }), g(Pe);
        var te = o(Pe, 2);
        {
          var Le = (ie) => {
            var se = bv(), X = x(se), H = y(X), re = o(X, 2);
            {
              var Re = (le) => {
                var oe = hv();
                ur(oe), Dr(oe, () => r(rt), (xt) => v(rt, xt)), c(le, oe);
              };
              C(re, (le) => {
                r(nt).length > 8 && le(Re);
              });
            }
            var ct = o(re, 2);
            Ve(ct, 21, () => r(nt).filter((le) => [le.name, de(le.name).alias].join(" ").toLowerCase().includes(r(rt).trim().toLowerCase())), (le) => le.name, (le, oe) => {
              const xt = /* @__PURE__ */ xe(() => de(r(oe).name));
              var qt = mv(), Pr = x(qt);
              ur(Pr);
              var ra, Vr = o(Pr, 2), an = x(Vr, !0), Xr = o(an);
              {
                var wa = (mn) => {
                  var ka = Nn();
                  k(() => m(ka, `· ${r(oe).name ?? ""}`)), c(mn, ka);
                };
                C(Xr, (mn) => {
                  r(xt).alias && mn(wa);
                });
              }
              var ya = o(Xr);
              {
                var No = (mn) => {
                  var ka = gv(), Fo = y(ka);
                  k(() => m(Fo, `aus ${r(xt).folder ?? ""} verschieben`)), c(mn, ka);
                };
                C(ya, (mn) => {
                  r(xt).folder && r(xt).folder !== r(ke) && mn(No);
                });
              }
              g(Vr), g(qt), k(() => {
                ra !== (ra = r(oe).name) && (Pr.value = (Pr.__value = ra) ?? ""), m(an, r(xt).alias || r(oe).name);
              }), hs(
                a,
                [],
                Pr,
                () => (r(oe).name, r(Ue)),
                (mn) => v(Ue, mn)
              ), c(le, qt);
            }), g(ct), g(se), k(() => m(H, `Container im Ordner (${r(Ue).length ?? ""})`)), c(ie, se);
          };
          C(te, (ie) => {
            r(tt) === "folder" && r(nt).length && ie(Le);
          });
        }
        var kr = o(te, 2);
        {
          var jt = (ie) => {
            var se = Aa(), X = y(se, !0);
            k(() => m(X, r(Wt))), c(ie, se);
          };
          C(kr, (ie) => {
            r(Wt) && ie(jt);
          });
        }
        var Mt = o(kr, 2);
        {
          var yt = (ie) => {
            var se = xv();
            c(ie, se);
          };
          C(Mt, (ie) => {
            r(ke) && r(tt) === "folder" && ie(yt);
          });
        }
        var pe = o(Mt, 2), fe = x(pe);
        {
          var bt = (ie) => {
            var se = Ev(), X = y(se, !0);
            k(() => {
              se.disabled = r(L) || r(ne), m(X, r(tt) === "card" ? "Zurücksetzen" : "Ordner auflösen");
            }), M("click", se, () => Ja(!0)), c(ie, se);
          };
          C(fe, (ie) => {
            r(ke) && ie(bt);
          });
        }
        var Nt = o(fe, 2), nr = o(Nt, 2);
        g(pe), g(J), g(S), Ca(S, (ie) => Fi?.(ie)), k(() => {
          m(I, r(tt) === "card" ? "Anzeige anpassen" : r(ke) ? "Ordner bearbeiten" : "Ordner erstellen"), Ie.disabled = r(L) || r(ne), Nt.disabled = r(L) || r(ne), nr.disabled = r(L) || r(ne);
        }), sn("cancel", S, (ie) => {
          r(L) || r(ne) ? ie.preventDefault() : v(tt, "");
        }), sn("submit", J, (ie) => {
          ie.preventDefault(), Ja();
        }), M("change", Ie, (ie) => Ee(ie.currentTarget.files?.[0])), M("input", Se, () => v(P, "")), Dr(Se, () => r(Rt), (ie) => v(Rt, ie)), M("click", Nt, () => v(tt, "")), c(z, S);
      };
      C(et, (z) => {
        r(tt) && z(Ut);
      });
    }
    k(
      (z, S) => {
        m(yr, `Alle (${r(nt).length ?? ""})`), m(mt, `Laufend (${z ?? ""})`), m($r, `Favoriten (${S ?? ""})`), m(zr, `Updates (${r(jn) ?? ""})`), gr = Yr(Bt, 1, "", null, gr, {
          compact: r(F).mode === "compact",
          listing: r(F).mode === "list",
          sorting: r(_e) && !r(st)
        });
      },
      [
        () => r(nt).filter((z) => z.state === "running").length,
        () => r(nt).filter((z) => de(z.name).favorite).length
      ]
    ), Dr(Ze, () => r(Tt), (z) => v(Tt, z)), wn(Xt, () => r(Me), (z) => v(Me, z)), c(h, w);
  };
  let l = kt(t, "timerAction"), u = kt(t, "groupStatus"), f = kt(t, "groupAction"), d = kt(t, "layout"), p = kt(t, "networkAction"), E = kt(t, "manageList"), T = kt(t, "containerAction"), A = kt(t, "updateCheck"), B = kt(t, "apiBase", 7, "/api/v1/plugins/docker"), U = kt(t, "view", 7, "operation");
  const D = [
    ["Medien", "🎬"],
    ["Datenbanken", "🗄️"],
    ["Netzwerk", "🌐"],
    ["Smart Home", "🏠"],
    ["Sicherung", "💾"],
    ["Entwicklung", "🛠️"],
    ["Monitoring", "📈"],
    ["Cloud", "☁️"],
    ["Gaming", "🕹️"],
    ["Downloads", "📥"],
    ["Archiv", "🗃️"]
  ], ue = [
    ...D.map((h) => h[1]),
    "📁",
    "🎧",
    "📷",
    "💬",
    "🔒",
    "🎮",
    "⚡",
    "📚"
  ];
  let F = /* @__PURE__ */ N(ar({ revision: 0, folders: [], cards: {} })), V = /* @__PURE__ */ N(!1), L = /* @__PURE__ */ N(!1), Ce = /* @__PURE__ */ N(""), Tt = /* @__PURE__ */ N(""), Me = /* @__PURE__ */ N(""), ge = /* @__PURE__ */ N(""), tt = /* @__PURE__ */ N(""), ke = /* @__PURE__ */ N(""), qe = /* @__PURE__ */ N(""), Rt = /* @__PURE__ */ N(""), Ct = /* @__PURE__ */ N(""), Kt = /* @__PURE__ */ N(""), Wt = /* @__PURE__ */ N(""), fr = /* @__PURE__ */ N(""), ir = /* @__PURE__ */ N(void 0), Q = /* @__PURE__ */ N(""), Ue = /* @__PURE__ */ N(ar([])), rt = /* @__PURE__ */ N("");
  const Rr = /* @__PURE__ */ xe(() => r(F).folders.length > 0 && r(F).folders.every((h) => h.closed));
  function j() {
    const h = sr();
    for (const w of h.folders) w.closed = !r(Rr);
    wr(h);
  }
  let ut = /* @__PURE__ */ N(!1), Ge = /* @__PURE__ */ N("");
  en(() => {
    const h = d();
    if (!h || U() === "settings") return;
    let w = !0;
    return h().then((R) => {
      w && (v(F, R, !0), v(V, !0));
    }).catch(() => {
      w && v(Ce, "Persönliche Ansicht nicht verfügbar. Bitte Seite neu laden.");
    }), () => {
      w = !1;
    };
  });
  function de(h) {
    return Object.hasOwn(r(F).cards, h) ? r(F).cards[h] : { alias: "", icon: "", tags: [], folder: "" };
  }
  let Yt = /* @__PURE__ */ N(ar([]));
  const nt = /* @__PURE__ */ xe(() => r(Yt).filter((h) => !h.backup));
  let P = /* @__PURE__ */ N(""), ne = /* @__PURE__ */ N(!1), _e = /* @__PURE__ */ N(!1), Te = /* @__PURE__ */ N(!1), Ke = /* @__PURE__ */ N(void 0), Ft = /* @__PURE__ */ N("");
  const cr = /* @__PURE__ */ xe(() => r(nt).filter((h) => de(h.name).pinned).sort((h, w) => fl(r(F), h.name, w.name))), vr = /* @__PURE__ */ xe(() => !!(r(F).cpu || r(F).ram || r(F).network));
  let Ae = /* @__PURE__ */ N(ar({}));
  const at = /* @__PURE__ */ xe(() => Kf(B(), (h, w) => r(Ae)[h] = w, ba));
  en(() => {
    const h = r(at);
    return () => h.close();
  });
  function G(h, w) {
    const R = r(at), q = new IntersectionObserver(([W]) => W.isIntersecting ? R.show(w) : R.hide(w));
    return q.observe(h), {
      destroy() {
        q.disconnect(), R.hide(w), delete r(Ae)[w];
      }
    };
  }
  async function Ee(h) {
    if (!(!h || r(ne))) {
      v(ne, !0), v(Wt, "");
      try {
        v(P, await Hf(h), !0), v(Rt, "");
      } catch (w) {
        v(Wt, w instanceof Error ? w.message : "Bild nicht lesbar.", !0);
      } finally {
        v(ne, !1);
      }
    }
  }
  function K(h) {
    const w = sr();
    w[h] = !w[h], wr(w);
  }
  function ae(h) {
    const w = sr();
    w.mode = h, wr(w);
  }
  function we(h, w) {
    const R = sr(), q = ms(R, h);
    q[w] = !q[w], wr(R);
  }
  function be(h, w, R) {
    const q = sr(), W = r(Er).find((b) => b.name === w)?.list.map((b) => b.name) ?? [];
    jf(q, h, w, W, R), wr(q);
  }
  function it(h, w) {
    const R = sr(), q = R.folders.find((W) => W.name === h);
    q && (R.folders = Do(R.folders, q, w), wr(R));
  }
  function dt(h, w, R) {
    if (!r(_e) || r(st) || r(L) || !h.dataTransfer) {
      h.preventDefault();
      return;
    }
    h.dataTransfer.effectAllowed = "move", h.dataTransfer.setData("text/plain", R), v(Ke, { kind: w, name: R }, !0);
  }
  function Zt() {
    v(Ke, void 0), v(Ft, "");
  }
  function Jt(h, w) {
    let R = w;
    const q = () => R.name ? "card:" + R.name : "folder:" + R.folder;
    function W() {
      return r(Ke) && !r(L) && !r(st) && r(_e) && (r(Ke).kind === "card" || !R.name && R.folder);
    }
    function b(Xt) {
      W() && (Xt.preventDefault(), v(Ft, q(), !0));
    }
    function Lt() {
      r(Ft) === q() && v(Ft, "");
    }
    function Ze(Xt) {
      if (!W() || !r(Ke)) return;
      Xt.preventDefault();
      const { kind: hr, name: yr } = r(Ke);
      if (Zt(), hr === "folder") it(yr, r(F).folders.findIndex((Ht) => Ht.name === R.folder));
      else if (yr !== R.name) {
        const Ht = r(Er).find((mt) => mt.name === R.folder)?.list ?? [];
        be(yr, R.folder, R.name ? Ht.findIndex((mt) => mt.name === R.name) : Ht.length);
      }
    }
    return h.addEventListener("dragover", b), h.addEventListener("dragleave", Lt), h.addEventListener("drop", Ze), {
      update(Xt) {
        R = Xt;
      },
      destroy() {
        h.removeEventListener("dragover", b), h.removeEventListener("dragleave", Lt), h.removeEventListener("drop", Ze);
      }
    };
  }
  const Ir = /* @__PURE__ */ xe(() => [...new Set(r(nt).flatMap((h) => de(h.name).tags))].sort()), st = /* @__PURE__ */ xe(() => !!(r(Tt).trim() || r(Me) || r(ge))), Er = /* @__PURE__ */ xe(() => {
    const h = /* @__PURE__ */ new Map();
    for (const w of r(nt)) {
      const R = de(w.name);
      r(Me) === "favorites" && !R.favorite || r(Me) === "updates" && !Sn(r(He)?.results[w.idFull]) || r(Me) === "running" && w.state !== "running" || r(Me) === "other" && w.state === "running" || r(ge) && !R.tags.includes(r(ge)) || [w.name, w.image, R.alias, R.folder, ...R.tags].join(" ").toLowerCase().includes(r(Tt).trim().toLowerCase()) && (h.has(R.folder) || h.set(R.folder, []), h.get(R.folder).push(w));
    }
    return [
      ...r(F).folders,
      { name: "", icon: "", closed: !1 }
    ].map((w) => {
      const R = h.get(w.name) ?? [];
      return R.sort((q, W) => fl(r(F), q.name, W.name)), {
        ...w,
        list: R,
        count: R.filter((q) => Sn(r(He)?.results[q.idFull])).length
      };
    }).filter((w) => w.list.length || !r(st) && (w.name || r(_e)));
  });
  function Cr(h, w = "") {
    const R = de(w), q = r(F).folders.find((W) => W.name === w);
    v(ke, w, !0), v(tt, h, !0), v(Wt, ""), v(rt, ""), v(
      Ue,
      w && h === "folder" ? r(nt).filter((W) => de(W.name).folder === w).map((W) => W.name) : [],
      !0
    ), v(qe, h === "card" ? R.alias : w, !0), v(Rt, h === "card" ? R.icon : q?.icon ?? "", !0), v(P, (h === "card" ? R.picture : q?.picture) ?? "", !0), v(Kt, R.tags.join(", "), !0), v(Ct, R.folder, !0);
  }
  function sr() {
    return structuredClone(ou(r(F)));
  }
  async function wr(h) {
    if (!(!d() || r(L))) {
      v(L, !0);
      try {
        if (new Blob([JSON.stringify(h)]).size > 2 * 1024 * 1024) throw Error("Ansicht zu groß. Bitte weniger eigene Bilder verwenden.");
        v(F, await d()(h), !0), v(tt, ""), v(Ce, ""), r(ge) && !r(Ir).includes(r(ge)) && v(ge, "");
      } catch (w) {
        const R = w instanceof Error ? w.message : "Speichern fehlgeschlagen.";
        r(tt) ? v(Wt, R, !0) : v(Ce, R, !0);
      } finally {
        v(L, !1);
      }
    }
  }
  function Ja(h = !1) {
    const w = sr(), R = r(qe).trim();
    if (r(tt) === "folder") {
      if (!h && (!R || w.folders.some((W) => W.name !== r(ke) && W.name.toLowerCase() === R.toLowerCase()))) {
        v(Wt, "Bitte einen freien Ordnernamen wählen.");
        return;
      }
      const q = w.folders.findIndex((W) => W.name === r(ke));
      if (q < 0) w.folders.push({
        name: R,
        picture: r(P),
        icon: r(Rt).trim(),
        closed: !1
      });
      else {
        h ? w.folders.splice(q, 1) : w.folders[q] = {
          ...w.folders[q],
          name: R,
          picture: r(P),
          icon: r(Rt).trim()
        };
        for (const W of Object.values(w.cards)) W.folder === r(ke) && (W.folder = h ? "" : R, h && delete W.rank);
      }
      if (!h) for (const W of r(nt)) {
        const b = de(W.name);
        r(Ue).includes(W.name) ? w.cards[W.name] = {
          ...b,
          folder: R,
          rank: b.folder === r(ke) && r(ke) ? b.rank : void 0
        } : r(ke) && b.folder === r(ke) && (w.cards[W.name].folder = "", delete w.cards[W.name].rank);
      }
    } else {
      const q = [
        ...new Set(r(Kt).split(",").map((W) => W.trim()).filter(Boolean))
      ];
      if (q.length > 12 || q.some((W) => W.length > 32)) {
        v(Wt, "Maximal zwölf Tags mit je 32 Zeichen.");
        return;
      }
      h ? delete w.cards[r(ke)] : w.cards[r(ke)] = {
        ...de(r(ke)),
        rank: r(Ct) === de(r(ke)).folder ? de(r(ke)).rank : void 0,
        alias: R,
        folder: r(Ct),
        picture: r(P),
        icon: r(Rt).trim(),
        tags: q
      };
    }
    wr(w);
  }
  function Ni(h) {
    const w = sr(), R = w.folders.find((q) => q.name === h);
    R && (R.closed = !R.closed, wr(w));
  }
  async function ea(h) {
    if (!p() || r(ye)) return;
    v(ye, !0), v(It, v(rr, ""), !0);
    const w = h?.name ?? "nx-" + r(fr).trim();
    try {
      await p()(h ? {
        action: "remove",
        name: w,
        id: h.idFull,
        confirm: r(Q)
      } : { action: "create", name: w }), v(rr, w + (h ? " entfernt." : " erstellt.")), v(fr, v(Q, ""), !0), v(ir, void 0), jr(ht);
    } catch (R) {
      v(It, R instanceof Error ? R.message : "Netzwerk konnte nicht geändert werden.", !0);
    } finally {
      v(ye, !1);
    }
  }
  function Fi(h) {
    h.showModal();
  }
  let He = /* @__PURE__ */ N(void 0), ta = /* @__PURE__ */ N(!1), Rn = /* @__PURE__ */ N(""), Yn = 0, ca, Un = /* @__PURE__ */ N(void 0), Cn = /* @__PURE__ */ N(0);
  en(() => {
    const h = r(Cn), w = u();
    if (!h || !w) return;
    let R = !0, q;
    async function W() {
      try {
        const b = await w(h);
        if (!R) return;
        ["done", "failed", "canceled"].includes(b.state) ? (v(Cn, 0), v(rr, b.message, !0), v(It, b.error ?? "", !0), jr(ht)) : q = setTimeout(W, 1200);
      } catch {
        R && (v(Cn, 0), v(It, "Status unter Aufträge prüfen."));
      }
    }
    return W(), () => {
      R = !1, clearTimeout(q);
    };
  });
  let qr = /* @__PURE__ */ N(!1), Kr = /* @__PURE__ */ N(ar([])), An = /* @__PURE__ */ N(void 0), va = /* @__PURE__ */ N(!1);
  function pa(h, w = !1) {
    v(va, w, !0), v(An, h.filter((R) => R.managed && !R.backup), !0);
  }
  const gn = /* @__PURE__ */ xe(() => r(Yt).filter((h) => h.managed && !h.backup)), jn = /* @__PURE__ */ xe(() => r(gn).filter((h) => Sn(r(He)?.results[h.idFull])).length);
  function Sn(h) {
    return !!h?.latest && h.latest !== h.installed;
  }
  function _a(h) {
    return new Date(h * 1e3).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" });
  }
  async function Gn(h) {
    if (!A()) return;
    clearTimeout(ca);
    const w = ++Yn;
    v(ta, h !== void 0);
    try {
      const R = await A()(h);
      if (w !== Yn) return;
      r(He)?.installing && !R.installing && jr(ht), v(He, R, !0), v(Rn, "");
    } catch (R) {
      w === Yn && (v(Rn, R instanceof Error ? R.message : "Prüfung fehlgeschlagen.", !0), v(He, void 0));
    } finally {
      w === Yn && (v(ta, !1), ca = setTimeout(() => {
        Gn();
      }, r(He)?.busy || r(He)?.installing ? 1200 : 3e4));
    }
  }
  en(() => {
    if (r(ht), A() && r(ve) === "containers" && !r(zt))
      return Gn(), () => {
        Yn++, clearTimeout(ca);
      };
  });
  let Wr = /* @__PURE__ */ N(null);
  const he = [
    { id: "containers", label: "Container" },
    { id: "backups", label: "Sicherungen" },
    { id: "images", label: "Images" },
    { id: "networks", label: "Netzwerke" },
    { id: "volumes", label: "Volumes" }
  ];
  let ve = /* @__PURE__ */ N("containers"), zt = /* @__PURE__ */ N(null), wt = /* @__PURE__ */ N("loading"), Gt = /* @__PURE__ */ N(""), ht = /* @__PURE__ */ N(0), We = /* @__PURE__ */ N(!1);
  const tr = /* @__PURE__ */ new Set();
  let Ot = /* @__PURE__ */ N(null), gt = /* @__PURE__ */ N(void 0), pr = /* @__PURE__ */ N(""), _r = /* @__PURE__ */ N(""), ye = /* @__PURE__ */ N(!1), It = /* @__PURE__ */ N(""), rr = /* @__PURE__ */ N("");
  const ha = {
    stop: "Stoppen",
    restart: "Neu starten",
    remove: "Entfernen",
    discard: "Sicherung entfernen",
    restore: "Wiederherstellen"
  };
  function Dn(h, w) {
    v(It, v(rr, v(pr, ""), !0), !0), v(_r, h.original || "recovered-" + h.idFull.slice(0, 12), !0), v(
      gt,
      {
        id: h.idFull,
        action: w,
        current: r(Yt).find((R) => R.name === h.original)
      },
      !0
    );
  }
  async function Zr(h, w) {
    if (!T() || r(ye)) return;
    v(It, v(rr, ""), !0), v(ye, !0);
    const R = { id: h.idFull, name: h.name, state: h.state, action: w };
    w !== "start" && w !== "edit" && w !== "update" && (R.confirm = w === "remove" || w === "discard" ? r(pr) : h.name), w === "restore" && (R.target = r(_r), r(gt)?.current && (R.current = r(gt).current.idFull, R.currentState = r(gt).current.state));
    try {
      if (await T()(R), v(gt, void 0), w === "duplicate" || w === "export") return;
      w !== "edit" && w !== "update" && (v(
        rr,
        w === "restore" ? "Wiederhergestellt als " + r(_r) + "." : h.name + " · Aktion ausgeführt.",
        !0
      ), jr(ht));
    } catch (q) {
      v(It, q instanceof Error ? q.message : "Aktion fehlgeschlagen.", !0);
    } finally {
      v(ye, !1);
    }
  }
  let ga = /* @__PURE__ */ N(ar([])), ma = /* @__PURE__ */ N(ar([])), Hn = /* @__PURE__ */ N(ar([]));
  en(() => {
    const h = U() === "settings" ? "settings" : r(ve), w = B();
    r(ht);
    const R = new AbortController();
    return tr.has(h) ? v(We, !0) : v(wt, "loading"), v(Gt, ""), (async () => {
      try {
        h === "settings" ? (v(Wr, await ln(w, "/status", R.signal), !0), v(
          Ot,
          r(Wr).reachable ? await ln(w, "/info", R.signal).catch(() => null) : null,
          !0
        )) : h === "containers" || h === "backups" ? v(Yt, await ln(w, "/containers", R.signal) ?? [], !0) : h === "images" ? v(ga, await ln(w, "/images", R.signal) ?? [], !0) : h === "networks" ? v(ma, await ln(w, "/networks", R.signal) ?? [], !0) : v(Hn, await ln(w, "/volumes", R.signal) ?? [], !0), tr.add(h), v(wt, "ready"), v(We, !1);
      } catch (q) {
        if (R.signal.aborted) return;
        v(We, !1), q instanceof yn && q.status === 401 && ba(), v(Gt, q instanceof yn ? q.message : "Die Daten konnten nicht geladen werden.", !0), v(wt, "error");
      }
    })(), () => R.abort();
  });
  function ba() {
    t.$$host.dispatchEvent(new CustomEvent(Md, { bubbles: !0, composed: !0 }));
  }
  let qn = /* @__PURE__ */ N(null);
  function xa(h) {
    v(ut, !1), v(gt, void 0), v(rr, v(It, ""), !0), v(ir, void 0), v(Q, ""), v(ve, h, !0);
  }
  function Ea(h) {
    v(zt, h.idFull || h.id, !0), v(qn, r(zt), !0);
  }
  function Oi() {
    v(zt, null);
  }
  en(() => {
    if (r(zt) !== null || r(qn) === null || r(wt) !== "ready") return;
    const h = r(qn), w = t.$$host.shadowRoot, R = Array.from(w?.querySelectorAll("button[data-id]") ?? []).find((q) => q.dataset.id === h);
    R && (R.focus(), v(qn, null));
  });
  var Xa = {
    get timerAction() {
      return l();
    },
    set timerAction(h) {
      l(h), Et();
    },
    get groupStatus() {
      return u();
    },
    set groupStatus(h) {
      u(h), Et();
    },
    get groupAction() {
      return f();
    },
    set groupAction(h) {
      f(h), Et();
    },
    get layout() {
      return d();
    },
    set layout(h) {
      d(h), Et();
    },
    get networkAction() {
      return p();
    },
    set networkAction(h) {
      p(h), Et();
    },
    get manageList() {
      return E();
    },
    set manageList(h) {
      E(h), Et();
    },
    get containerAction() {
      return T();
    },
    set containerAction(h) {
      T(h), Et();
    },
    get updateCheck() {
      return A();
    },
    set updateCheck(h) {
      A(h), Et();
    },
    get apiBase() {
      return B();
    },
    set apiBase(h = "/api/v1/plugins/docker") {
      B(h), Et();
    },
    get view() {
      return U();
    },
    set view(h = "operation") {
      U(h), Et();
    }
  }, Qa = xn(), Ii = ce(Qa);
  {
    var $i = (h) => {
      var w = Cv(), R = ce(w), q = x(R), W = o(x(q), 2), b = y(W, !0);
      g(q);
      var Lt = o(q, 2);
      {
        var Ze = (mt) => {
          var ft = kv();
          c(mt, ft);
        }, Xt = (mt) => {
          var ft = Aa(), Qt = y(ft, !0);
          k(() => m(Qt, r(Gt))), c(mt, ft);
        }, hr = (mt) => {
          var ft = Tv(), Qt = o(x(ft), 2), $r = x(Qt);
          let Mr;
          var zr = y($r, !0);
          g(Qt);
          var Ar = o(Qt, 3), Lr = y(Ar, !0), Jr = o(Ar, 3), Oe = y(Jr, !0), je = o(Jr, 3), At = y(je, !0);
          g(ft), k(() => {
            Mr = Yr($r, 1, "badge", null, Mr, { ok: r(Wr).reachable, warn: !r(Wr).reachable }), m(zr, r(Wr).reachable ? "Erreichbar" : "Nicht erreichbar"), m(Lr, r(Wr).engineVersion || "Unbekannt"), m(Oe, r(Wr).socket), m(At, r(Wr).pluginVersion || "Unbekannt");
          }), c(mt, ft);
        };
        C(Lt, (mt) => {
          r(wt) === "loading" ? mt(Ze) : r(wt) === "error" ? mt(Xt, 1) : r(Wr) && mt(hr, 2);
        });
      }
      g(R);
      var yr = o(R, 2);
      {
        var Ht = (mt) => {
          var ft = Rv(), Qt = o(x(ft), 2), $r = o(x(Qt)), Mr = y($r, !0), zr = o($r, 3), Ar = y(zr, !0), Lr = o(zr, 3), Jr = y(Lr, !0), Oe = o(Lr, 3), je = y(Oe, !0), At = o(Oe, 3), er = y(At, !0);
          g(Qt), g(ft), k(() => {
            m(Mr, r(Ot).name), m(Ar, r(Ot).version), m(Jr, r(Ot).storageDriver), m(je, r(Ot).rootDir), m(er, r(Ot).containers.total);
          }), c(mt, ft);
        };
        C(yr, (mt) => {
          r(Ot) && mt(Ht);
        });
      }
      k(() => {
        ee(R, "aria-busy", r(We)), W.disabled = r(We) || r(wt) === "loading", m(b, r(We) ? "Aktualisiert …" : r(wt) === "error" ? "Erneut versuchen" : "Aktualisieren");
      }), M("click", W, () => jr(ht)), c(h, w);
    }, Mi = (h) => {
      So(h, {
        get apiBase() {
          return B();
        },
        get id() {
          return r(zt);
        },
        onback: Oi,
        onunauthorized: ba
      });
    }, zi = (h) => {
      var w = ep(), R = ce(w), q = x(R), W = x(q);
      let b;
      var Lt = o(W, 2);
      let Ze;
      var Xt = y(Lt), hr = o(Lt, 2);
      {
        var yr = (Oe) => {
          var je = Dv(), At = x(je);
          Ve(At, 17, () => he.slice(1), vt, (Qe, Je) => {
            var lt = Av(), St = y(lt, !0);
            k(() => {
              lt.disabled = r(ye), m(St, r(Je).label);
            }), M("click", lt, () => xa(r(Je).id)), c(Qe, lt);
          });
          var er = o(At, 2);
          {
            var lr = (Qe) => {
              var Je = Sv();
              M("click", Je, () => E()?.()), c(Qe, Je);
            };
            C(er, (Qe) => {
              E() && Qe(lr);
            });
          }
          g(je), c(Oe, je);
        };
        C(hr, (Oe) => {
          r(ut) && Oe(yr);
        });
      }
      g(q);
      var Ht = o(q, 2), mt = y(Ht, !0);
      g(R);
      var ft = o(R, 2), Qt = x(ft);
      {
        var $r = (Oe) => {
          var je = Nv();
          c(Oe, je);
        }, Mr = (Oe) => {
          var je = Fv(), At = x(je), er = y(At, !0), lr = o(At, 2);
          g(je), k(() => m(er, r(Gt))), M("click", lr, () => jr(ht)), c(Oe, je);
        }, zr = (Oe) => {
          var je = pl(), At = ce(je);
          {
            var er = (Ne) => {
              var ze = Aa(), ot = y(ze, !0);
              k(() => m(ot, r(It))), c(Ne, ze);
            };
            C(At, (Ne) => {
              r(It) && Ne(er);
            });
          }
          var lr = o(At, 2);
          {
            var Qe = (Ne) => {
              var ze = Ov(), ot = y(ze, !0);
              k(() => m(ot, r(rr))), c(Ne, ze);
            };
            C(lr, (Ne) => {
              r(rr) && Ne(Qe);
            });
          }
          var Je = o(lr, 2);
          {
            var lt = (Ne) => {
              var ze = Iv(), ot = o(ce(ze), 2);
              {
                let Dt = /* @__PURE__ */ xe(() => r(Yt).filter((Bt) => Bt.backup));
                i(ot, () => r(Dt));
              }
              c(Ne, ze);
            }, St = (Ne) => {
              s(Ne);
            };
            C(Je, (Ne) => {
              r(ve) === "backups" ? Ne(lt) : Ne(St, -1);
            });
          }
          c(Oe, je);
        }, Ar = (Oe) => {
          var je = Qi(), At = x(je);
          {
            var er = (Qe) => {
              var Je = $v();
              c(Qe, Je);
            }, lr = (Qe) => {
              var Je = Pv(), lt = x(Je), St = o(x(lt));
              Ve(St, 21, () => r(ga), (Ne) => Ne.idFull || Ne.id, (Ne, ze) => {
                var ot = Bv(), Dt = x(ot), Bt = x(Dt);
                {
                  var gr = ($) => {
                    var Y = xn(), Z = ce(Y);
                    Ve(Z, 17, () => r(ze).tags ?? [], vt, (me, Ie, Be, $t) => {
                      var $e = Ji(), Se = y($e, !0);
                      k(() => m(Se, r(Ie))), c(me, $e);
                    }), c($, Y);
                  }, or = ($) => {
                    var Y = Mv();
                    c($, Y);
                  };
                  C(Bt, ($) => {
                    (r(ze).tags ?? []).length > 0 ? $(gr) : $(or, -1);
                  });
                }
                var Br = o(Bt), Sr = y(Br, !0);
                g(Dt);
                var mr = o(Dt), et = y(mr, !0), Ut = o(mr), z = y(Ut, !0), S = o(Ut), J = x(S);
                {
                  var O = ($) => {
                    var Y = zv();
                    c($, Y);
                  }, I = ($) => {
                    var Y = Lv();
                    c($, Y);
                  };
                  C(J, ($) => {
                    r(ze).inUse ? $(O) : $(I, -1);
                  });
                }
                g(S), g(ot), k(
                  ($, Y) => {
                    m(Sr, r(ze).id), m(et, $), m(z, Y);
                  },
                  [
                    () => on(r(ze).sizeBytes),
                    () => li(r(ze).created)
                  ]
                ), c(Ne, ot);
              }), g(St), g(lt), g(Je), c(Qe, Je);
            };
            C(At, (Qe) => {
              r(ga).length === 0 ? Qe(er) : Qe(lr, -1);
            });
          }
          g(je), c(Oe, je);
        }, Lr = (Oe) => {
          var je = Zv(), At = x(je);
          {
            var er = (lt) => {
              var St = Uv(), Ne = o(ce(St), 4), ze = x(Ne), ot = o(x(ze));
              ur(ot), ee(ot, "pattern", "[a-z0-9][a-z0-9_\\-]{0,43}"), g(ze);
              var Dt = o(ze, 2);
              g(Ne);
              var Bt = o(Ne, 2);
              {
                var gr = (et) => {
                  var Ut = Vv(), z = x(Ut), S = x(z), J = o(S);
                  ur(J), g(z);
                  var O = o(z, 2), I = o(O, 2);
                  g(Ut), k(() => {
                    m(S, `Zum Entfernen ${r(ir).name ?? ""} eingeben`), O.disabled = r(ye), I.disabled = r(ye) || r(Q) !== r(ir).name;
                  }), Dr(J, () => r(Q), ($) => v(Q, $)), M("click", O, () => v(ir, void 0)), M("click", I, () => ea(r(ir))), c(et, Ut);
                };
                C(Bt, (et) => {
                  r(ir) && et(gr);
                });
              }
              var or = o(Bt, 2);
              {
                var Br = (et) => {
                  var Ut = Aa(), z = y(Ut, !0);
                  k(() => m(z, r(It))), c(et, Ut);
                };
                C(or, (et) => {
                  r(It) && et(Br);
                });
              }
              var Sr = o(or, 2);
              {
                var mr = (et) => {
                  var Ut = Yv(), z = y(Ut, !0);
                  k(() => m(z, r(rr))), c(et, Ut);
                };
                C(Sr, (et) => {
                  r(rr) && et(mr);
                });
              }
              k((et) => Dt.disabled = et, [() => r(ye) || !r(fr).trim()]), sn("submit", Ne, (et) => {
                et.preventDefault(), ea();
              }), Dr(ot, () => r(fr), (et) => v(fr, et)), c(lt, St);
            };
            C(At, (lt) => {
              p() && lt(er);
            });
          }
          var lr = o(At, 2);
          {
            var Qe = (lt) => {
              var St = jv();
              c(lt, St);
            }, Je = (lt) => {
              var St = Wv(), Ne = x(St), ze = o(x(Ne));
              Ve(ze, 21, () => r(ma), (ot) => ot.idFull || ot.id, (ot, Dt) => {
                var Bt = Kv(), gr = x(Bt), or = x(gr, !0), Br = o(or), Sr = y(Br, !0);
                g(gr);
                var mr = o(gr), et = x(mr, !0), Ut = o(et);
                {
                  var z = (O) => {
                    var I = vl();
                    k(() => I.disabled = r(ye) || !!r(Dt).containers?.length), M("click", I, () => {
                      v(ir, r(Dt), !0), v(Q, "");
                    }), c(O, I);
                  };
                  C(Ut, (O) => {
                    r(Dt).managed && p() && O(z);
                  });
                }
                g(mr);
                var S = o(mr);
                Ve(
                  S,
                  21,
                  () => r(Dt).subnets ?? [],
                  vt,
                  (O, I) => {
                    var $ = Hv(), Y = x($, !0), Z = o(Y);
                    {
                      var me = (Ie) => {
                        var Be = Gv(), $t = y(Be);
                        k(() => m($t, `(Gateway ${r(I).gateway ?? ""})`)), c(Ie, Be);
                      };
                      C(Z, (Ie) => {
                        r(I).gateway && Ie(me);
                      });
                    }
                    g($), k(() => m(Y, r(I).subnet)), c(O, $);
                  },
                  (O) => {
                    Fn();
                    var I = Nn("–");
                    c(O, I);
                  }
                ), g(S);
                var J = o(S);
                Ve(
                  J,
                  21,
                  () => r(Dt).containers ?? [],
                  vt,
                  (O, I) => {
                    var $ = Ji(), Y = y($, !0);
                    k(() => m(Y, r(I).name)), c(O, $);
                  },
                  (O) => {
                    var I = qv();
                    c(O, I);
                  }
                ), g(J), g(Bt), k(() => {
                  m(or, r(Dt).name), m(Sr, r(Dt).id), m(et, r(Dt).driver);
                }), c(ot, Bt);
              }), g(ze), g(Ne), g(St), c(lt, St);
            };
            C(lr, (lt) => {
              r(ma).length === 0 ? lt(Qe) : lt(Je, -1);
            });
          }
          g(je), c(Oe, je);
        }, Jr = (Oe) => {
          var je = Qi(), At = x(je);
          {
            var er = (Qe) => {
              var Je = Jv();
              c(Qe, Je);
            }, lr = (Qe) => {
              var Je = Qv(), lt = x(Je), St = o(x(lt));
              Ve(St, 21, () => r(Hn), (Ne) => Ne.name, (Ne, ze) => {
                var ot = Xv(), Dt = x(ot), Bt = y(Dt, !0), gr = o(Dt), or = y(gr, !0), Br = o(gr), Sr = y(Br, !0), mr = o(Br), et = y(mr, !0), Ut = o(mr), z = y(Ut, !0);
                g(ot), k(
                  (S, J) => {
                    m(Bt, r(ze).name), m(or, r(ze).driver), m(Sr, r(ze).mountpoint), m(et, S), m(z, J);
                  },
                  [
                    () => r(ze).sizeBytes == null ? "nicht ermittelt" : on(r(ze).sizeBytes),
                    () => li(r(ze).created)
                  ]
                ), c(Ne, ot);
              }), g(St), g(lt), g(Je), c(Qe, Je);
            };
            C(At, (Qe) => {
              r(Hn).length === 0 ? Qe(er) : Qe(lr, -1);
            });
          }
          g(je), c(Oe, je);
        };
        C(Qt, (Oe) => {
          r(wt) === "loading" ? Oe($r) : r(wt) === "error" ? Oe(Mr, 1) : r(ve) === "containers" || r(ve) === "backups" ? Oe(zr, 2) : r(ve) === "images" ? Oe(Ar, 3) : r(ve) === "networks" ? Oe(Lr, 4) : r(ve) === "volumes" && Oe(Jr, 5);
        });
      }
      g(ft), k(
        (Oe) => {
          b = Yr(W, 1, "tab", null, b, { active: r(ve) === "containers" }), W.disabled = r(ye), Ze = Yr(Lt, 1, "tab", null, Ze, { active: r(ve) !== "containers" }), ee(Lt, "aria-expanded", r(ut)), m(Xt, `${Oe ?? ""} ▾`), Ht.disabled = r(We) || r(ye), m(mt, r(We) ? "Lädt …" : "Neu laden"), ee(ft, "aria-busy", r(We));
        },
        [
          () => r(ve) === "containers" ? "Weitere" : he.find((Oe) => Oe.id === r(ve))?.label
        ]
      ), M("click", W, () => xa("containers")), M("click", Lt, () => v(ut, !r(ut))), M("click", Ht, () => {
        v(gt, void 0), v(It, v(rr, ""), !0), jr(ht);
      }), c(h, w);
    };
    C(Ii, (h) => {
      U() === "settings" ? h($i) : r(zt) ? h(Mi, 1) : h(zi, -1);
    });
  }
  return c(e, Qa), qa(Xa);
}
Si(["click", "change", "input"]);
customElements.define("nexos-plugin-docker", Di(
  tp,
  {
    timerAction: {},
    groupStatus: {},
    groupAction: {},
    layout: {},
    networkAction: {},
    manageList: {},
    containerAction: {},
    updateCheck: {},
    apiBase: {},
    view: {}
  },
  [],
  [],
  { mode: "open" },
  id
));
