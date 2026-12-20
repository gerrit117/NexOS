const pr = /* @__PURE__ */ Symbol("$state"), ei = /* @__PURE__ */ Symbol("component"), ys = /* @__PURE__ */ Symbol("legacy props"), ti = /* @__PURE__ */ Symbol("attributes"), Yn = /* @__PURE__ */ Symbol("class"), zn = /* @__PURE__ */ Symbol("style"), Un = /* @__PURE__ */ Symbol("text"), Or = /* @__PURE__ */ Symbol("form reset");
const Cs = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml")
), Gr = 3, qr = 8, ks = 1, Ns = 2, ri = 4, Ds = 8, As = 16, ni = 1, ai = "[", ii = "[!", Hn = "[?", ea = "]", Xt = {}, Je = /* @__PURE__ */ Symbol("uninitialized"), Ss = "http://www.w3.org/1999/xhtml", si = !1;
function Fs() {
  console.warn("https://svelte.dev/e/derived_inert");
}
function dn(e) {
  console.warn("https://svelte.dev/e/hydration_mismatch");
}
function Os() {
  console.warn("https://svelte.dev/e/select_multiple_invalid_value");
}
function Is() {
  console.warn("https://svelte.dev/e/svelte_boundary_reset_noop");
}
let z = !1;
function Dt(e) {
  z = e;
}
let U;
function dt(e) {
  if (e === null)
    throw dn(), Xt;
  return U = e;
}
function vn() {
  return dt(/* @__PURE__ */ It(U));
}
function p(e) {
  if (z) {
    if (/* @__PURE__ */ It(U) !== null)
      throw dn(), Xt;
    U = e;
  }
}
function mt(e = 1) {
  if (z) {
    for (var t = e, r = U; t--; )
      r = /** @type {TemplateNode} */
      /* @__PURE__ */ It(r);
    U = r;
  }
}
function Gn(e = !0) {
  for (var t = 0, r = U; ; ) {
    if ($t(r) === qr) {
      var n = fr(r) ?? "";
      if (n === ea) {
        if (t === 0) return r;
        t -= 1;
      } else (n === ai || n === ii || // "[?" followed by the serialized error, for failed boundaries
      n.startsWith(Hn) || // "[1", "[2", etc. for if blocks
      n[0] === "[" && !isNaN(Number(n.slice(1)))) && (t += 1);
    }
    var a = (
      /** @type {TemplateNode} */
      /* @__PURE__ */ It(r)
    );
    e && ma(r), r = a;
  }
}
function ta(e) {
  if (!e || $t(e) !== qr)
    throw dn(), Xt;
  return fr(e) ?? "";
}
var cn = Array.isArray, $s = Array.prototype.indexOf, xr = Array.prototype.includes, _n = Array.from, en = Object.keys, Lr = Object.defineProperty, Kt = Object.getOwnPropertyDescriptor, Ms = Object.getOwnPropertyDescriptors, Ps = Object.prototype, Ls = Array.prototype, li = Object.getPrototypeOf, ya = Object.isExtensible;
const Bs = () => {
};
function Vs(e) {
  for (var t = 0; t < e.length; t++)
    e[t]();
}
function Ys() {
  var e, t, r = new Promise((n, a) => {
    e = n, t = a;
  });
  return { promise: r, resolve: e, reject: t };
}
function zs(e) {
  var t = te;
  if (t === null)
    return e;
  if ((t.f & 32768) === 0 && (t.f & 4) === 0)
    throw e;
  hn(e, t);
}
function hn(e, t) {
  if (e === Xt)
    throw e;
  if (!(t !== null && (t.f & 16384) !== 0)) {
    for (; t !== null; ) {
      if ((t.f & 128) !== 0 && (t.f & 33570816) === 0) {
        if ((t.f & 32768) === 0)
          throw e;
        try {
          t.b.error(e);
          return;
        } catch (r) {
          e = r;
        }
      }
      t = t.parent;
    }
    throw e;
  }
}
function Us(e, t, r) {
  throw new Error("https://svelte.dev/e/each_key_duplicate");
}
function Hs(e) {
  throw new Error("https://svelte.dev/e/effect_in_teardown");
}
function Gs() {
  throw new Error("https://svelte.dev/e/effect_in_unowned_derived");
}
function qs(e) {
  throw new Error("https://svelte.dev/e/effect_orphan");
}
function Ks() {
  throw new Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function Ws() {
  throw new Error("https://svelte.dev/e/hydration_failed");
}
function oi() {
  throw new Error("https://svelte.dev/e/invalid_bundler_config");
}
function js() {
  throw new Error("https://svelte.dev/e/state_descriptors_fixed");
}
function Zs() {
  throw new Error("https://svelte.dev/e/state_prototype_fixed");
}
function Js() {
  throw new Error("https://svelte.dev/e/state_unsafe_mutation");
}
function Xs() {
  throw new Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
}
let ra = !1, Qs = !1, na = !1, at = null;
function tn(e) {
  at = e;
}
function aa(e, t = !1, r) {
  at = {
    p: at,
    i: !1,
    c: null,
    e: null,
    s: e,
    x: null,
    r: (
      /** @type {Effect} */
      te
    ),
    l: null
  };
}
function ia(e) {
  var t = (
    /** @type {ComponentContext} */
    at
  ), r = t.e;
  if (r !== null) {
    t.e = null;
    for (var n of r)
      gi(n);
  }
  return e !== void 0 && (t.x = e), t.i = !0, at = t.p, sa(e);
}
function sa(e = {}) {
  return Lr(e, ei, { value: !0 }), e;
}
function ui() {
  return !0;
}
let ar = [];
function fi() {
  var e = ar;
  ar = [], Vs(e);
}
function pn(e) {
  if (ar.length === 0 && !$r) {
    var t = ar;
    queueMicrotask(() => {
      t === ar && fi();
    });
  }
  ar.push(e);
}
function el() {
  for (; ar.length > 0; )
    fi();
}
function di(e) {
  return e === this.v;
}
function tl(e, t) {
  return e != e ? t == t : e !== t || e !== null && typeof e == "object" || typeof e == "function";
}
function vi(e) {
  return !tl(e, this.v);
}
let ci = null;
function rl(e, t, r, n) {
  var a = t.map(gn);
  {
    n(a);
    return;
  }
}
function nl(e) {
  for (; e.merged !== null; ) e = e.merged;
  return e;
}
const al = -7169;
function nt(e, t) {
  e.f = e.f & al | t;
}
function Kr(e) {
  (e.f & 512) !== 0 || e.edges === null ? nt(e, 1024) : nt(e, 4096);
}
// @__NO_SIDE_EFFECTS__
function gn(e) {
  var t = 2050;
  return te !== null && (te.f |= 524288), {
    ctx: at,
    deps: null,
    dv: null,
    edges: null,
    effects: null,
    equals: di,
    f: t,
    fn: e,
    reactions: null,
    rv: 0,
    v: (
      /** @type {V} */
      Je
    ),
    wv: 0,
    parent: te,
    ac: null
  };
}
const Ca = /* @__PURE__ */ Symbol("obsolete");
// @__NO_SIDE_EFFECTS__
function Ct(e) {
  const t = /* @__PURE__ */ gn(e);
  return ki(t), t;
}
// @__NO_SIDE_EFFECTS__
function il(e) {
  const t = /* @__PURE__ */ gn(e);
  return t.equals = vi, t;
}
function sl(e) {
  var t = e.effects;
  if (t !== null) {
    e.effects = null;
    for (var r = 0; r < t.length; r += 1)
      pt(
        /** @type {Effect} */
        t[r]
      );
  }
}
function En(e) {
  var t = te, r = e.parent;
  if (!Ut && r !== null && e.v !== Je && // if it was never evaluated before, it's guaranteed to fail downstream, so we try to execute instead
  (r.f & 24576) !== 0)
    return Fs(), Kr(e), e.v;
  Qt(r);
  try {
    return sl(e), Si(e);
  } finally {
    Qt(t);
  }
}
function Br(e) {
  var t = (
    /** @type {Derived} */
    e
  );
  if (_a(t)) {
    var r = He?.records, n = r?.get(t);
    n !== void 0 && un(n.deps, n.dv) ? (r.delete(t), Ii(t, n)) : En(t);
  }
}
function rn(e) {
  var t = (
    /** @type {Map<Derived, Derived | DerivedRecord | BatchValue>} */
    ir
  ), r = t.get(e);
  if (r !== void 0 || ht !== null && (e.f & 512) === 0 && (r = Nl(e), r !== void 0))
    return r;
  var n = Yr, a = (
    /** @type {Batch} */
    He
  ), i = (
    /** @type {Map<Value, BatchValue>} */
    de.get(e)
  ), l = i ?? e, o = i === void 0 ? (e.f & 67108864) !== 0 : i.assigned, u = (
    /** @type {DerivedRecord | undefined} */
    a.get_record(e)
  );
  return o && !ca((u ?? e).deps, l.wv) ? r = l : u !== void 0 && un(u.deps, u.dv) ? r = u : i === void 0 && !o && e.dv !== null && un(e.deps, e.dv) ? r = e : (En(e), r = /** @type {DerivedRecord | undefined} */
  a.records?.get(e) ?? e), (e.f & 512) !== 0 ? t.set(e, r) : ht !== null && Dl(e, r, n), r;
}
function ll(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      (t.teardown || (t.f & 134217728) !== 0) && (t.teardown?.(), t.fn !== null && (t.teardown = Bs), ha(t), ua(t));
}
function _i(e) {
  if (e.effects !== null)
    for (const t of e.effects)
      t.teardown && t.fn !== null && zr(t);
}
function nn(e, t) {
  var r = {
    f: 0,
    v: e,
    reactions: null,
    equals: di,
    rv: 0,
    wv: 0
  };
  return r;
}
// @__NO_SIDE_EFFECTS__
function Y(e, t) {
  const r = nn(e);
  return ki(r), r;
}
// @__NO_SIDE_EFFECTS__
function hi(e, t = !1, r = !0) {
  const n = nn(e);
  return t || (n.equals = vi), n;
}
function Ir(e) {
  Z !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
  // to ensure we error if state is set inside an inspect effect
  (!wt || (Z.f & 131072) !== 0) && ui() && (Z.f & 4325394) !== 0 && (At === null || !At.has(e)) && Js();
}
function T(e, t, r = !1) {
  return Ir(e), qt(e, t, r);
}
function qt(e, t, r = !1) {
  let n = r ? Nt(t) : t;
  return an(e, n, Pr);
}
function ol(e, t) {
  return Ir(e), an(e, t, Pr);
}
function an(e, t, r = null) {
  var n = e.equals(t) && (e.f & 8388608) === 0, a = de?.get(e);
  if (!n || a !== void 0 && (a.e || !e.equals.call(a, t))) {
    var i = Tt.ensure();
    (e.f & 67110914) === 2050 && En(
      /** @type {Derived} */
      e
    ), i.capture(e, t, n, !1, r), te !== null && (te.f & 1024) !== 0 && (te.f & 96) === 0 && (ct === null ? Cl([e]) : ct.push(e));
  } else Ut && pi(e);
  return t;
}
function Wt(e, t = 1) {
  var r = s(e), n = t === 1 ? r++ : r--;
  return ol(e, r), n;
}
function ka(e) {
  qt(e, e.v + 1);
}
let Zt = null, cr = null, fe = null, jr = null, me = null;
function qn(e) {
  me = e;
}
function sn(e) {
  var t = me = {
    reverted_values: new Map(me?.reverted_values),
    derived_cache: /* @__PURE__ */ new Map(),
    parent: me
  };
  for (const [r, n] of e ?? []) t.reverted_values.set(r, n);
  return t;
}
function pi(e) {
  for (var t = me; t !== null; t = t.parent)
    t.reverted_values.delete(e), t.derived_cache.clear();
}
let de = null, ir = null, He = null, Kn = null;
var yn = /* @__PURE__ */ new Set();
let $r = !1, Mr = null, Pr = null;
var Na = 0, rr = null, Cn = 0;
let ul = 1, kn = null, Da = 0;
const Wn = [], ln = [];
function fl(e) {
  for (let t = ln.length - 1; t >= 0; t--)
    e.wv >= ln[t] && Wn[t].push(e);
}
class Tt {
  id = ul++;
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
  #y = !1;
  #f = !1;
  constructor() {
    cr === null ? Zt = cr = this : (cr.next = this, this.prev = cr), cr = this;
  }
  #c() {
    return !1;
  }
  /**
   * Whether `effect` is a branch that this batch skips, or that only exists offscreen for other batches
   * @param {Effect} effect
   */
  #d(t) {
    return this.#l.has(t) || (t.f & 33554432) !== 0 && !this.#u.has(t);
  }
  /**
   * Whether `effect` is inside a branch that this batch skips, i.e. doesn't exist in its view of the world
   * @param {Effect} effect
   */
  is_skipped(t) {
    for (var r = (
      /** @type {Effect | null} */
      t
    ); r !== null; r = r.parent)
      if (this.#d(r)) return !0;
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
  is_blocked_by(t, r = null) {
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
    (this.#l.delete(t) || !this.#u.has(t) && ((t.f & 33554432) !== 0 || this.folded.some((r) => r.#l.has(t)))) && this.revalidate_branch(t), this.#u.add(t);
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
    for (var r = t.first; r !== null; r = r.next) {
      var n = r.f;
      (n & 24576) === 0 && !this.#d(r) && ((n & 131168) === 0 && r.fn !== null && this.schedule(r, 4096), this.revalidate_branch(r));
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
  #h(t) {
    var r = [];
    for (const l of this.#n)
      if (!((l.f & 24576) !== 0 || (l.f & 6144) === 0)) {
        for (var n = l, a = !1; n.parent !== null; ) {
          n = n.parent;
          var i = n.f;
          if ((i & 96) !== 0) {
            if (n.wv === t) {
              a = !0;
              break;
            }
            n.wv = t;
          }
        }
        a || r.push(n);
      }
    return this.#n = [], r;
  }
  #v() {
    for (var t = this; t !== null; )
      t = t.#b();
  }
  /**
   * Processes this batch and returns the batch that needs to be processed next, if any
   * @returns {Batch | null}
   */
  #b() {
    if (fe = jr = this, this.#a.length > 0) {
      for (const N of this.#a) {
        var t = this.#t.get(N) ?? 0;
        t <= 1 ? this.#t.delete(N) : this.#t.set(N, t - 1);
      }
      this.#a.length = 0;
    }
    if (me?.derived_cache.clear(), this.started = !0, kn = this.id, this.#s.size > 0) {
      for (const [N, O] of this.#s) this.#m(N, O);
      this.#s.clear();
    }
    this.activate();
    for (var r = Mr = [], n = [], a = Pr = [], i = Da + 1; this.#n.length > 0; ) {
      Na++ > 1e3 && (this.#_(), cl());
      var l = ++Da, o = this.#h(l);
      Wn.push(o), ln.push(l);
      try {
        for (let N = 0; N < o.length; N++) {
          var u = o[N];
          (u.f & 16384) === 0 && this.#g(u, r, n, l);
        }
      } catch (N) {
        const O = this.#c();
        if (O)
          this.#o(n), this.#o(r), this.#o(this.#n), this.#o(a);
        else {
          for (const R of this.#n)
            nt(R, 1024);
          for (const R of a)
            nt(R, 1024);
        }
        this.#n = [];
        for (const R of o)
          jn(R, 0);
        throw O || this.discard(), N;
      } finally {
        Wn.pop(), ln.pop();
      }
      if (this.#n.length > 0) {
        for (const N of n) this.#n.push(N);
        for (const N of r) this.#n.push(N);
        n.length = 0, r.length = 0;
      }
    }
    if (fe = null, a.length > 0) {
      var f = Tt.ensure();
      for (const N of a)
        (N.f & 1024) === 0 && f.schedule(N, 4096);
    }
    if (Mr = null, Pr = null, this.merge_requests.size > 0) {
      const N = Array.from(this.merge_requests, nl).filter((O) => O !== this && O.linked && !O.is_fork).sort((O, R) => O.id - R.id);
      if (this.merge_requests.clear(), N.length > 0) {
        this.#o(n), this.#o(r);
        for (var d = this, c = N.length; c--; ) {
          var g = N[c];
          g !== d && (g.#x(d), d = g);
        }
        return d;
      }
    }
    if (this.#c()) {
      this.#o(n), this.#o(r);
      for (const N of this.#l)
        jn(N, i);
      return a.length > 0 ? (
        /** @type {Batch} */
        /** @type {unknown} */
        fe
      ) : null;
    }
    const w = this.#w();
    if (w)
      return this.#o(n), this.#o(r), w.#x(this), w;
    this.#R(!0), this.#T(this.#e);
    var D = Zr, A = gr;
    try {
      Zr = !0;
      var h = Aa(n);
      Aa(r, h);
    } finally {
      Zr = D, gr = A;
    }
    this.#i?.resolve();
    var S = (
      /** @type {Batch | null} */
      /** @type {unknown} */
      fe
    );
    if (this.#t.size === 0 && (this.#n.length === 0 || S !== null) && this.#_(), S !== null && me !== null)
      for (const [N, O] of me.reverted_values)
        S.previous.get(N)?.wv !== O.wv && me.reverted_values.delete(N);
    return S;
  }
  /**
   * Schedule the reactions that (transitively) depend on `sources` for re-validation in this batch.
   * They are marked MAYBE_DIRTY, which means that they are only re-run if the exact versions
   * of their dependencies differ from the ones they last saw (in this batch's view of the world)
   * @param {Iterable<Source>} sources
   */
  #p(t) {
  }
  /**
   * Traverse the effect tree, executing effects or stashing
   * them for later execution as appropriate
   * @param {Effect} root
   * @param {Effect[]} effects
   * @param {Effect[]} render_effects
   * @param {number} version
   */
  #g(t, r, n, a) {
    t.wv = a - 1;
    for (var i = t.first; i !== null; ) {
      var l = i.f, o = (l & 96) !== 0, u = o && i.wv < a, f = u || (l & 139264) !== 0 || this.#d(i);
      if (!f && i.fn !== null) {
        o ? (l & 64) !== 0 && (i.wv = a - 1) : (l & 4) !== 0 ? r.push(i) : _a(i) && zr(i);
        var d = i.first;
        if (d !== null) {
          i = d;
          continue;
        }
      }
      for (; i !== null; ) {
        var c = i.next;
        if (c !== null) {
          i = c;
          break;
        }
        i = i.parent;
      }
    }
  }
  #w() {
    for (var t = this.prev; t !== null; t = t.prev)
      if (!t.is_fork && this.#C(t)) return t;
    return null;
  }
  /** @param {Batch} batch */
  #C(t) {
    for (const r of this.current.keys())
      if (t.current.has(r)) return !0;
    return !1;
  }
  /**
   * Take over the writes of a later batch that depends on this one, because it finished first
   * or aborted one of this batch's runs.
   * Values it produced (async results, deriveds) remain valid; block effects select their
   * branches again for this batch, if needed (their selections are keyed by batch)
   * @param {Batch} batch
   */
  #x(t) {
    for (const n of t.merge_requests) this.merge_requests.add(n);
    t.merge_requests.clear();
    for (const [n, a] of t.current) {
      if (!this.previous.has(n)) {
        const i = t.previous.get(n);
        i && this.previous.set(n, i);
      }
      this.current.set(n, a);
    }
    for (const [n, a] of t.async_deriveds) {
      const i = this.async_deriveds.get(n);
      i && i !== a && a.promise.then(i.resolve, i.reject), this.async_deriveds.set(n, a);
    }
    for (const [n, a] of t.records ?? [])
      (n.f & 16) === 0 && (this.records?.get(n), (this.records ??= /* @__PURE__ */ new Map()).set(n, a), t.records?.delete(n));
    if (t.async_deriveds.clear(), t.#t.size > 0) {
      for (const [n, a] of t.#t)
        this.#t.set(n, (this.#t.get(n) ?? 0) + a);
      t.#t.clear();
    }
    if (t.#a.length > 0) {
      for (const n of t.#a)
        this.#a.push(n);
      t.#a.length = 0;
    }
    if (t.#s.size > 0) {
      for (const [n, a] of t.#s)
        this.#E(n, a);
      t.#s.clear();
    }
    const r = () => t.discard();
    this.oncommit(r), this.ondiscard(r), t.merged = this, t.#_();
  }
  /**
   * Note that `effect` needs to be (re-)validated, without downgrading a DIRTY effect to MAYBE_DIRTY
   * @param {Effect} effect
   * @param {number} status DIRTY or MAYBE_DIRTY
   */
  #E(t, r) {
    (r === 2048 || this.#s.get(t) !== 2048) && this.#s.set(t, r);
  }
  /**
   * @param {Effect[]} effects
   */
  #o(t) {
    for (var r = 0; r < t.length; r += 1) {
      var n = t[r], a = n.f & 6144;
      a !== 0 && (this.#E(n, n.dv === null ? 4096 : a), nt(n, 1024));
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
  capture(t, r, n, a = !1, i = null) {
    var l = this.previous.get(t), o = hl(this, t);
    l === void 0 && (l = o?.previous.get(t), l === void 0 && (t.v !== Je || (t.f & 4194306) === 0) && (l = {
      v: t.v,
      wv: t.wv,
      e: (t.f & 8388608) !== 0,
      assigned: (t.f & 67108864) !== 0
    }), l !== void 0 && this.previous.set(t, l)), Ut ? pi(t) : l !== void 0 && (me?.reverted_values.set(t, l), me?.derived_cache.clear());
    var u = {
      v: r,
      wv: n ? t.wv : va(),
      e: a,
      // a write to a derived is an assignment
      assigned: (t.f & 2) !== 0,
      async: (t.f & 4194304) !== 0
    };
    this.current.set(t, u), Zr && (gr ??= /* @__PURE__ */ new Set()).add(t), de?.set(t, u), n && da(), ir?.delete(
      /** @type {Derived} */
      t
    ), !this.is_fork && o !== null && o.previous.set(t, u), !this.is_fork && !n && o === null && pl(t, u), n || (rr = null, Cn = 0, this.mark(t, 2048, i), rr = null);
  }
  deactivate() {
    fe = jr = de = ir = He = null;
  }
  flush() {
    var t = sn(this.previous);
    try {
      if (this.#v(), yn.size > 0)
        for (const r of yn)
          yn.delete(r), r.linked && !r.#f && r.#v();
    } finally {
      Na = 0, Kn = null, Mr = null, Pr = null, me = t.parent, this.deactivate();
    }
  }
  discard() {
    this.#T(this.#r);
    for (const t of this.async_deriveds.values())
      t.reject(Ca);
    this.#_(), this.#i?.resolve();
  }
  #k() {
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
      jt?.size ? jt : null
    );
  }
  /** @param {(batch: Batch) => void} fn */
  ondiscard(t) {
    (this.#r ??= /* @__PURE__ */ new Map()).set(
      t,
      jt?.size ? jt : null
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
  #T(t) {
    t === null || t.size === 0 || (pa(() => {
      for (const [n, a] of t) {
        if (a === null) {
          n(this);
          continue;
        }
        var r = sn();
        for (const [i, l] of a)
          r.reverted_values.has(i) && r.reverted_values.set(i, l);
        try {
          n(this);
        } finally {
          me = r.parent;
        }
      }
    }), t.clear());
  }
  settled() {
    return (this.#i ??= Ys()).promise;
  }
  static ensure() {
    if (fe === null) {
      const t = fe = new Tt();
      jr === null && !$r && pn(() => {
        t.started || t.flush();
      });
    }
    return fe;
  }
  /**
   * Make this the current batch, and its view of the world the active one
   */
  activate() {
    fe = this, He = this, kn !== this.id && (kn = null);
    {
      de = ir = null;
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
    for (var r = this.records?.get(t), n = this.folded.length; r === void 0 && n--; )
      r = this.folded[n].records?.get(t);
    return r;
  }
  /**
   * @param {Value} signal
   * @param {number} status should be DIRTY or MAYBE_DIRTY
   * @param {Effect[] | null} [updated_during_traversal]
   * @returns {void}
   */
  mark(t, r, n = null) {
    var a = t.reactions;
    if (a !== null) {
      var i = a.length;
      if (Cn += i, Cn > 1e5 && rr === null && (rr = /* @__PURE__ */ new Set()), rr !== null) {
        if (rr.has(t)) return;
        rr.add(t);
      }
      for (var l = 0; l < i; l++) {
        var o = a[l], u = o.f, f = (u & 2048) === 0;
        if ((u & 2) !== 0) {
          f && nt(o, r);
          var d = (
            /** @type {Derived} */
            o
          );
          ir?.delete(d), this.mark(d, 4096, n);
        } else if (f) {
          var c = (
            /** @type {Effect} */
            o
          );
          (u & 16) !== 0 && Bt !== null && (nt(c, r), Bt.add(c)), n !== null ? (nt(c, r), n.push(c)) : this.schedule(c, r);
        }
      }
    }
  }
  /**
   * Schedule `effect` to be (re-)validated when this batch is processed.
   * @param {Effect} effect
   * @param {number} status DIRTY or MAYBE_DIRTY
   */
  schedule(t, r) {
    if (Kn = t, jr === this || !this.started && !this.is_fork && t === Z) {
      this.#m(t, r);
      return;
    }
    if (!this.started && !this.is_fork && this.prev === null && this.next === null && He === null) {
      this.#m(t, r);
      return;
    }
    (t.f & 2097152) === 0 && (r = 4096), this.#E(t, r);
  }
  /**
   * @param {Effect} effect
   * @param {number} status
   */
  #m(t, r) {
    (t.f & 2048) === 0 && nt(t, r), this.#n.push(t);
  }
  /** @param {boolean} commit whether the effects' runs become global state */
  #R(t = !1) {
    var r = this.records;
    if (r !== null) {
      this.records = null;
      for (const [a, i] of r)
        if ((a.f & 16386) === 0) {
          var n = (a.f & 4194304) !== 0 && Ia(i) && !Ia(a);
          if (t && !n && (Ii(a, i), (a.f & 4194304) !== 0))
            for (let l = Zt; l !== null; l = l.next)
              l !== this && !l.records?.has(a) && l.async_deriveds.get(
                /** @type {Effect} */
                a
              )?.reject(Ca);
          Il(a);
        }
    }
  }
  /**
   * A batch that committed while work inside a pending boundary was in flight stays linked, so that the results
   * arrive in it. Its writes are the real world now, part of every other batch's view, so it comes first from now
   * on: This ensures logic about who sees what values in intersects/merge/etc work correctly.
   */
  #N() {
  }
  #_() {
    if (this.linked) {
      var t = this.prev, r = this.next;
      t === null ? Zt = r : t.next = r, r === null ? cr = t : r.prev = t, this.linked = !1, this.#R();
    }
  }
}
let dl = null;
function Yt(e) {
  return vl(e);
}
function vl(e) {
  var t = $r, r = He !== fe ? He : null;
  $r = !0;
  try {
    for (var n; ; ) {
      if (el(), fe === null)
        return (
          /** @type {T} */
          n
        );
      fe.flush();
    }
  } finally {
    $r = t, He = r;
  }
}
function cl() {
  try {
    Ks();
  } catch (e) {
    hn(e, Kn);
  }
}
var Zr = !1, gr = null;
let Bt = null, jt = null;
function _l(e) {
  if ((e.f & 32772) !== 4) return !1;
  for (var t = e.b; t !== null; t = t.parent)
    if (t.is_pending)
      return t.defer_effect(e), !0;
  return !1;
}
function Aa(e, t = null) {
  var r = e.length;
  if (r === 0) return t;
  for (var n = 0; n < r; ) {
    var a = e[n++];
    if ((a.f & 24576) === 0 && // don't run if already marked for destruction in the next batch
    // (this can happen if an effect writes a value which e.g. makes an if block falsy)
    !fe?.is_skipped(a) && !_l(a) && _a(a)) {
      Bt = /* @__PURE__ */ new Set();
      var i = Vr;
      if (zr(a), a.edges === null && a.first === null && a.nodes === null && a.teardown === null && a.ac === null && fa(a), Bt?.size > 0) {
        var l = me;
        t !== null && sn(t);
        var o = jt;
        jt = new Map(t);
        try {
          for (const f of Bt) {
            if ((f.f & 24576) !== 0 || fe?.is_skipped(f)) continue;
            const d = [f];
            let c = f.parent;
            for (; c !== null; )
              Bt.has(c) && (Bt.delete(c), d.push(c)), c = c.parent;
            for (let g = d.length - 1; g >= 0; g--) {
              const w = d[g];
              (w.f & 24576) !== 0 || fe?.is_skipped(w) || zr(w);
            }
          }
        } finally {
          jt = o, Bt?.clear(), me = l;
        }
      }
      if (Vr !== i && fe !== null && gr !== null)
        for (const f of gr) {
          var u = fe.current.get(f);
          u !== void 0 && u.wv > i && (t ??= /* @__PURE__ */ new Map()).set(f, u);
        }
    }
    gr?.clear();
  }
  return Bt = null, t;
}
function hl(e, t) {
  for (var r = e.next; r !== null && (r.is_fork || !r.current.has(t)); )
    r = r.next;
  return r;
}
function pl(e, t) {
  da(), e.v = t.v, e.wv = t.wv, e.f = t.e ? e.f | 8388608 : e.f & -8388609, (e.f & 2) !== 0 && (e.f |= 67108864, Kr(
    /** @type {Derived} */
    e
  ));
}
function jn(e, t) {
  if (!(t !== 0 && (e.f & 32) !== 0 && e.wv < t)) {
    nt(e, 1024);
    for (var r = e.first; r !== null; )
      jn(r, t), r = r.next;
  }
}
function gl(e) {
  te === null && (Z === null && qs(), Gs()), Ut && Hs();
}
function El(e, t) {
  var r = t.last;
  r === null ? t.last = t.first = e : (r.next = e, e.prev = r, t.last = e);
}
function zt(e, t) {
  var r = te;
  r !== null && (r.f & 8192) !== 0 && (e |= 8192);
  var n = {
    ctx: at,
    deps: null,
    dv: null,
    edges: null,
    nodes: null,
    f: e | 2048 | 512,
    first: null,
    fn: t,
    last: null,
    next: null,
    parent: r,
    b: r && r.b,
    prev: null,
    teardown: null,
    wv: 0,
    ac: null,
    r: ci
  }, a = n;
  if ((e & 4) !== 0)
    Mr !== null ? Mr.push(n) : Tt.ensure().schedule(n, 2048);
  else if (t !== null) {
    try {
      zr(n);
    } catch (l) {
      throw pt(n), l;
    }
    a.edges === null && a.teardown === null && a.nodes === null && a.first === a.last && // either `null`, or a singular child
    (a.f & 524288) === 0 && (a = a.first, (e & 16) !== 0 && (e & 65536) !== 0 && a !== null && (a.f |= 65536));
  }
  if (a !== null && (a.parent = r, r !== null && El(a, r), Z !== null && (Z.f & 2) !== 0 && (e & 64) === 0)) {
    var i = (
      /** @type {Derived} */
      Z
    );
    (i.effects ??= []).push(a);
  }
  return n;
}
function ml() {
  return Z !== null && !wt;
}
function bl(e) {
  const t = zt(8, null);
  return nt(t, 1024), t.teardown = e, t;
}
function _r(e) {
  gl();
  var t = (
    /** @type {Effect} */
    te.f
  ), r = !Z && (t & 32) !== 0 && at !== null && !at.i;
  if (r) {
    var n = (
      /** @type {ComponentContext} */
      at
    );
    (n.e ??= []).push(e);
  } else
    return gi(e);
}
function gi(e) {
  return zt(4, e);
}
function wl(e) {
  Tt.ensure();
  const t = zt(524352, e);
  return () => {
    pt(t);
  };
}
function xl(e) {
  Tt.ensure();
  const t = zt(524352, e);
  return (r = {}) => new Promise((n) => {
    r.outro ? br(t, () => {
      pt(t), n(void 0);
    }) : (pt(t), n(void 0));
  });
}
function Ei(e) {
  return zt(4, e);
}
function la(e, t = 0) {
  return zt(8 | t, e);
}
function M(e, t = [], r = [], n = []) {
  rl(n, t, r, (a) => {
    zt(8, () => {
      e(...a.map(s));
    });
  });
}
function oa(e, t = 0) {
  var r = zt(16 | t, e);
  return r;
}
function Jt(e) {
  return zt(524320, e);
}
function mi(e) {
  var t = e.teardown;
  if (t !== null) {
    e.teardown = null;
    const r = Ut, n = mn, a = me, i = Z;
    Fa(!0), Ft(null);
    try {
      t.call(null);
    } catch (l) {
      hn(l, e.parent);
    } finally {
      Fa(r, n), qn(a), Ft(i);
    }
  }
}
function ua(e, t = !1) {
  var r = e.first;
  for (e.first = e.last = null; r !== null; ) {
    var n = r.next;
    (r.f & 64) !== 0 ? bi(r) : pt(r, t), r = n;
  }
}
function Tl(e) {
  for (var t = e.first; t !== null; ) {
    var r = t.next;
    (t.f & 64) !== 0 ? (fa(t), bi(t)) : (t.f & 32) === 0 && pt(t), t = r;
  }
}
function bi(e) {
  e.parent = e.prev = e.next = null, fl(e);
}
function pt(e, t = !0) {
  var r = !1;
  (t || (e.f & 262144) !== 0) && e.nodes !== null && e.nodes.end !== null && (Rl(
    e.nodes.start,
    /** @type {TemplateNode} */
    e.nodes.end
  ), r = !0), e.f |= 33554432, ua(e, t && !r), ha(e);
  var n = e.nodes && e.nodes.t;
  if (n !== null)
    for (const i of n)
      i.stop();
  mi(e), e.f ^= 33554432, e.f |= 16384;
  var a = e.parent;
  a !== null && a.first !== null && fa(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.dv = e.edges = e.fn = e.nodes = e.ac = e.b = e.r = null;
}
function Rl(e, t) {
  for (; e !== null; ) {
    var r = e === t ? null : /* @__PURE__ */ It(e);
    ma(
      /** @type {ChildNode} */
      e
    ), e = r;
  }
}
function fa(e) {
  var t = e.parent, r = e.prev, n = e.next;
  r !== null && (r.next = n), n !== null && (n.prev = r), t !== null && (t.first === e && (t.first = n), t.last === e && (t.last = r));
}
function br(e, t, r = !0) {
  var n = [];
  e.f |= 256, wi(e, n, !0);
  var a = () => {
    r && pt(e), t && t();
  }, i = n.length;
  if (i > 0) {
    var l = me, o = () => {
      if (!--i) {
        var f = me;
        try {
          l && (l.derived_cache.clear(), qn(l)), a();
        } finally {
          l && qn(f);
        }
      }
    };
    for (var u of n)
      u.out(o);
  } else
    a();
}
function wi(e, t, r) {
  if ((e.f & 8192) === 0) {
    e.f ^= 8192;
    var n = e.nodes && e.nodes.t;
    if (n !== null)
      for (const o of n)
        (o.is_global || r) && t.push(o);
    for (var a = e.first; a !== null; ) {
      var i = a.next;
      if ((a.f & 64) === 0) {
        var l = (a.f & 65536) !== 0 || // If this is a branch effect without a block effect parent,
        // it means the parent block effect was pruned. In that case,
        // transparency information was transferred to the branch effect.
        (a.f & 32) !== 0 && (e.f & 16) !== 0;
        wi(a, t, l ? r : !1);
      }
      a = i;
    }
  }
}
function on(e) {
  e.f &= -257, xi(e, !0);
}
function xi(e, t) {
  if ((e.f & 256) === 0 && (e.f & 8192) !== 0) {
    e.f ^= 8192;
    var r = ra;
    ((e.f & 1024) === 0 || r) && Tt.ensure().schedule(e, 4096);
    for (var n = e.first; n !== null; ) {
      var a = n.next, i = (n.f & 65536) !== 0 || (n.f & 32) !== 0;
      xi(n, i ? t : !1), n = a;
    }
    var l = e.nodes && e.nodes.t;
    if (l !== null)
      for (const o of l)
        (o.is_global || t) && o.in();
  }
}
function Ti(e, t) {
  if (e.nodes)
    for (var r = e.nodes.start, n = e.nodes.end; r !== null; ) {
      var a = r === n ? null : /* @__PURE__ */ It(r);
      Ot(t, r), r = a;
    }
}
let Sa = !1;
function Ri() {
  Sa || (Sa = !0, Gl(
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
            t[Or]?.();
      });
    },
    // In the capture phase to guarantee we get noticed of it (no possibility of stopPropagation)
    { capture: !0 }
  ));
}
function yl(e) {
  var t = Z, r = te;
  Ft(null), Qt(null);
  try {
    return e();
  } finally {
    Ft(t), Qt(r);
  }
}
function yi(e, t, r, n = r) {
  e.addEventListener(t, () => yl(r));
  const a = (
    /** @type {any} */
    e[Or]
  );
  a ? e[Or] = () => {
    a(), n(!0);
  } : e[Or] = () => n(!0), Ri();
}
let Ut = !1, mn = 0;
function Fa(e, t = Vr) {
  Ut = e, mn = t;
}
let Ci = { v: void 0, wv: 0, e: !1, assigned: !1 }, Z = null, wt = !1;
function Ft(e) {
  Z = e;
}
let te = null;
function Qt(e) {
  te = e;
}
let At = null;
function ki(e) {
  Z !== null && ((Z.f & 2097152) !== 0 || (Z.f & 2) !== 0) && (At ??= /* @__PURE__ */ new Set()).add(e);
}
let be = null, ft = 0, Er = null, ct = null;
function Cl(e) {
  ct = e;
}
let Vr = 1, sr = 0, or = sr;
function Oa(e) {
  or = e;
}
let St = 0, ht = null, Yr = 0;
function da() {
  St !== 0 && (ht?.clear(), Yr++);
}
function kl() {
  St = 0, ht = null;
}
function Nl(e) {
  if (ht !== null) {
    var t = ht.get(e);
    if (t && t.entry.wv === t.wv) return t.entry;
  }
}
function Dl(e, t, r) {
  ht !== null && r === Yr && ht.set(e, { entry: t, wv: t.wv });
}
function va(e = !1) {
  return e || da(), ++Vr;
}
function Ni(e) {
  return de === null ? (Br(e), e.wv) : (e.f & 2) !== 0 ? rn(
    /** @type {Derived} */
    e
  ).wv : (de.get(e) ?? e).wv;
}
function un(e, t) {
  if (e !== null) {
    St !== 0 && de !== null && (St += t.length, St > 1e5 && (ht ??= /* @__PURE__ */ new Map()));
    for (var r = 0; r < t.length; r++)
      if (Ni(e[r]) !== t[r]) return !1;
  }
  return !0;
}
function ca(e, t, r = null) {
  if (e !== null)
    for (var n = 0; n < e.length; n++) {
      var a = e[n];
      if ((a.f & 2) === 0) {
        if (Ni(a) > t) return !0;
        continue;
      }
      var i = (
        /** @type {Derived} */
        a
      );
      if (de === null ? Br(
        /** @type {Derived} */
        a
      ) : i = rn(
        /** @type {Derived} */
        a
      ), i.wv > t) {
        var l = i === a ? (a.f & 67108864) !== 0 : !("dv" in i);
        if (l) return !0;
        if (r === null)
          r = /* @__PURE__ */ new Set();
        else if (r.has(i))
          continue;
        if (ca(
          /** @type {DerivedRecord} */
          i.deps,
          t,
          r
        ))
          return !0;
        r.add(i);
      }
    }
  return !1;
}
function Di(e) {
  return (e.f & 4194320) !== 0 && He?.get_record(e) || e;
}
function _a(e) {
  var t = e.f;
  if ((t & 6144) === 0)
    return !1;
  if ((t & 67108864) !== 0) {
    if (ca(e.deps, e.wv)) return !0;
  } else {
    if ((t & 2048) !== 0)
      return !0;
    var r = Di(e), n = r.deps, a = r.dv;
    if (a === null) return !0;
    if (de === null) {
      var i = St !== 0, l = Yr;
      if (i && (St += a.length, St > 1e5 && (ht ??= /* @__PURE__ */ new Map(), (t & 512) === 0 && ht.get(
        /** @type {Derived} */
        e
      ) === null)))
        return !1;
      for (var o = 0, u = a.length; o < u; o++) {
        var f = (
          /** @type {Value[]} */
          n[o]
        );
        if (Br(f), f.wv !== a[o]) return !0;
      }
      i && (t & 514) === 2 && l === Yr && ht?.set(
        /** @type {Derived} */
        e,
        null
      );
    } else if (!un(n, a))
      return !0;
  }
  return (t & 512) !== 0 && nt(e, 1024), !1;
}
function Ai(e, t, r) {
  var n = e.reactions;
  if (n !== null && !(At !== null && At.has(e)))
    for (var a = r === void 0 ? 2048 : 4096, i = 0; i < n.length; i++) {
      var l = n[i];
      if ((l.f & 2) !== 0) {
        var o = (
          /** @type {Derived} */
          l
        );
        if (r ??= /* @__PURE__ */ new Set(), r.has(o)) continue;
        r.add(o), Ai(o, t, r);
      } else t === l && Tt.ensure().schedule(t, a);
    }
}
let hr = null;
function Ia({ deps: e, dv: t }) {
  return t === null || t.some((r, n) => (
    /** @type {Value[]} */
    e[n].wv !== r
  ));
}
function Al(e) {
  return (e & 4194304) === 0 && (e & 32784) !== 32784 ? !1 : He !== null && He === fe;
}
function Si(e) {
  var t = be, r = ft, n = Er, a = ct, i = Z, l = At, o = at, u = wt, f = or, d = e.f;
  be = /** @type {null | Value[]} */
  null, ft = 0, Er = null, ct = null, Z = (d & 96) === 0 ? e : null, At = null, tn(e.ctx), wt = !1, or = ++sr;
  var c = hr;
  hr = null;
  try {
    e.f |= 2097152;
    var g = (
      /** @type {Function} */
      e.fn
    ), w = g();
    if (e.f |= 32768, $a(e, d, w, !1), ui() && ct !== null && !wt && // bail out if the effect didn't read anything
    (be !== null || ft > 0) && (e.f & 6146) === 0)
      for (var D = 0; D < /** @type {Source[]} */
      ct.length; D++)
        Ai(
          ct[D],
          /** @type {Effect} */
          e
        );
    if (i !== null && i !== e) {
      if (sr++, i.deps !== null)
        for (let h = 0; h < r; h += 1)
          i.deps[h].rv = sr;
      if (t !== null)
        for (const h of t)
          h.rv = sr;
      ct !== null && (a === null ? a = ct : a.push(.../** @type {Source[]} */
      ct));
    }
    return w;
  } catch (h) {
    var A = h;
    try {
      A = zs(h);
    } finally {
      $a(e, d, A, A === h);
    }
    return A;
  } finally {
    hr?.signal, e.f ^= 2097152, be = t, ft = r, Er = n, ct = a, Z = i, At = l, tn(o), wt = u, or = f, hr = c;
  }
}
function $a(e, t, r, n) {
  var a = e.deps, i = ft + (be === null ? 0 : be.length), l = e.dv;
  if ((e.f & 16384) === 0) {
    if ((t & 2) !== 0 && Ut) {
      for (var o = 0, u = 0; u < i; u++) {
        var f = u < ft ? (
          /** @type {Value[]} */
          a[u]
        ) : (
          /** @type {Value[]} */
          be[u - ft]
        );
        o = Math.max(o, Bi(f));
      }
      Ci = {
        v: r,
        wv: o,
        e: n,
        assigned: (t & 67108864) !== 0
      };
      return;
    }
    if ((t & 2) !== 0 && de === null && Zt !== null && Zt.next !== null && Oi(
      /** @type {Derived} */
      e,
      t
    ), be === null && de === null && l !== null && i === a?.length && e.edges === a && (t & 4194320) === 0) {
      for (var d = 0; d < i; d++) l[d] = a[d].wv;
      l.length !== i && (l.length = i), (t & 2) !== 0 && Fi(
        /** @type {Derived} */
        e,
        r,
        n
      );
      return;
    }
    Sl(e, t, i, r, n);
  }
}
function Fi(e, t, r) {
  var n = e.f & -67108865;
  (r || (n & 8388608) !== 0 || !e.equals(t)) && (e.v = t, e.wv = va(!0), n = r ? n | 8388608 : n & -8388609), e.f = n, Kr(e);
}
function Sl(e, t, r, n, a) {
  var i = Al(t);
  if (de !== null && (t & 2) !== 0) {
    var l = de.get(
      /** @type {Derived} */
      e
    );
    l !== void 0 && l.wv !== /** @type {Derived} */
    e.wv && (i = !0);
  }
  var o = e.deps, u = o;
  (be !== null || ft !== o?.length) && (u = ft === 0 ? be : (
    /** @type {Value[]} */
    o.slice(0, ft).concat(be ?? [])
  ));
  for (var f = !i && de === null && e.dv !== null ? e.dv : [], d = 0; d < r; d++) {
    var c = (
      /** @type {Value[]} */
      u[d]
    );
    f[d] = Fl(c), de !== null && (t & 2) !== 0 && (f[d] !== c.wv || (c.f & 1026) === 2) && (i = !0);
  }
  f.length !== r && (f.length = r), !i && de !== null && (t & 2) !== 0 && Oi(
    /** @type {Derived} */
    e,
    t
  );
  var g = i || $i(e), w = ml() && (e.f & 512) !== 0, D = e.edges;
  if (i && D !== null) {
    if (be !== null) {
      e.edges = D = D.slice();
      for (c of be)
        xr.call(D, c) || (D.push(c), w && (c.reactions ??= []).push(e));
    }
  } else if (!g && D === o) {
    if (D !== null)
      for (d = ft; d < D.length; d++) fn(e, D[d]);
    if (w && be !== null)
      for (c of be) (c.reactions ??= []).push(e);
    e.edges = u;
  } else {
    var A = new Set(u);
    if (g)
      for (var h = Zt; h !== null; h = h.next)
        for (c of h.records?.get(e)?.deps ?? []) A.add(c);
    var S = g ? Array.from(A) : u;
    for (c of D ?? [])
      A.delete(c) || fn(e, c);
    if (w)
      for (c of A) (c.reactions ??= []).push(e);
    e.edges = S;
  }
  if (i) {
    var N = (
      /** @type {Batch} */
      He
    );
    (N.records ??= /* @__PURE__ */ new Map()).set(
      e,
      (t & 2) !== 0 ? {
        deps: u,
        dv: f,
        v: n,
        e: a,
        wv: Ol(
          /** @type {Derived} */
          e,
          N,
          n,
          a
        ),
        ac: hr
      } : { deps: u, dv: f, ac: hr }
    );
  } else
    e.deps = u, e.dv = f, (t & 2) !== 0 && (Fi(
      /** @type {Derived} */
      e,
      n,
      a
    ), He?.records?.delete(e));
}
function Oi(e, t) {
  var r = e.dv;
  if (
    // no valid run, or one that doesn't depend on anything — which is only run again if it was invalidated
    !(r === null || r.length === 0 || // an assigned value isn't a run, see `get_view`
    (t & 67108864) !== 0)
  )
    for (var n, a = Zt; a !== null; a = a.next)
      a !== He && !a.records?.has(e) && (n ??= {
        deps: e.deps,
        dv: r.slice(),
        v: e.v,
        wv: e.wv,
        e: (t & 8388608) !== 0
      }, (a.records ??= /* @__PURE__ */ new Map()).set(e, n));
}
function Fl(e) {
  if (de === null) return e.wv;
  if ((e.f & 2) !== 0) {
    var t = (
      /** @type {Map<Derived, Derived | DerivedRecord | BatchValue>} */
      ir
    ), r = t.get(
      /** @type {Derived} */
      e
    );
    return r !== void 0 ? r.wv : Er?.get(
      /** @type {Derived} */
      e
    ) ?? -1;
  }
  return (de.get(e) ?? e).wv;
}
function Ol(e, t, r, n) {
  if (!n) {
    var a = (
      /** @type {DerivedRecord | undefined} */
      t.get_record(e)
    );
    if (a !== void 0 && !a.e && e.equals.call(a, r))
      return a.wv;
    if ((e.f & 8388608) === 0 && e.equals(r)) return e.wv;
  }
  return va(!0);
}
function Ii(e, t) {
  if (e.deps = t.deps, e.dv = (e.f & 2) !== 0 ? t.dv.slice() : t.dv, (e.f & 2) !== 0) {
    var r = (
      /** @type {Derived} */
      e
    );
    r.v = t.v, r.wv = /** @type {number} */
    t.wv, r.f = (t.e ? r.f | 8388608 : r.f & -8388609) & -67108865, Kr(r);
  }
  e.ac = t.ac ?? null, t.ac = null;
}
function $i(e) {
  for (var t = Zt; t !== null; t = t.next)
    if (t.records?.has(e)) return !0;
  return !1;
}
function Il(e) {
  var t = e.edges, r = e.deps;
  if (!(t === r || $i(e))) {
    for (
      var n of
      /** @type {Value[]} */
      t
    )
      (r === null || !xr.call(r, n)) && fn(e, n);
    e.edges = r;
  }
}
function Mi(e, t) {
  var r = e.reactions ??= [];
  xr.call(r, t) || r.push(t);
}
function fn(e, t) {
  let r = t.reactions;
  if (r !== null) {
    var n = $s.call(r, e);
    if (n !== -1) {
      var a = r.length - 1;
      a === 0 ? r = t.reactions = null : (r[n] = r[a], r.pop());
    }
  }
  if (r === null && (t.f & 2) !== 0 && // Destroying a child effect while updating a parent effect can cause a dependency to appear
  // to be unused, when in fact it is used by the currently-updating parent. Checking `new_deps`
  // allows us to skip the expensive work of disconnecting and immediately reconnecting it
  (be === null || !xr.call(be, t))) {
    var i = (
      /** @type {Derived} */
      t
    );
    (i.f & 512) !== 0 && (i.f ^= 512, ir?.delete(i)), i.v !== Je && Kr(i), ll(i), ha(i);
  }
}
function ha(e) {
  var t = e.edges;
  if (t !== null)
    for (var r = 0; r < t.length; r++)
      fn(e, t[r]);
}
function zr(e) {
  var t = e.f;
  if ((t & 16384) === 0) {
    nt(e, 1024);
    var r = te;
    te = e;
    try {
      if ((t & 16777232) !== 0 ? Tl(e) : ua(e), mi(e), (e.f & 16384) !== 0) return;
      var n = Si(e);
      e.teardown = typeof n == "function" ? n : null, (t & 96) === 0 && (e.wv = Vr);
      var a;
      si && Qs && (e.f & 2048) !== 0 && e.edges;
    } finally {
      te = r;
    }
  }
}
async function $l() {
  await Promise.resolve(), Yt();
}
function s(e) {
  var t = e.f, r = (t & 2) !== 0, n = !1, a = null;
  if (Z !== null && !wt) {
    var i = te !== null && (te.f & 16384) !== 0;
    if (!i && (At === null || !At.has(e))) {
      n = r && (e.f & 512) === 0 && (Z.f & 512) !== 0;
      var l = Z.deps;
      if ((Z.f & 2097152) !== 0)
        e.rv < sr && (e.rv = sr, be === null && l !== null && l[ft] === e ? ft++ : be === null ? be = [e] : be.push(e));
      else {
        a = Z;
        var o = Z.edges;
        (o === null || !xr.call(o, e)) && (Z.edges = o === null ? [e] : [...o, e]), Mi(e, Z);
      }
    }
  }
  if (Ut) {
    var u = Li(e);
    if (u !== void 0) {
      if (u.e) throw u.v;
      return u.v;
    }
  }
  var f;
  if (r) {
    var d = (
      /** @type {Derived} */
      e
    ), c = (d.f & 32768) === 0;
    if (n && (d.f |= 512), (t & 512) === 0 && !c && St === 0) {
      St = 1;
      try {
        de === null ? Br(d) : f = rn(d);
      } finally {
        kl();
      }
    } else de === null ? Br(d) : f = rn(d);
    if (f !== void 0 && (d.f & 512) === 0 && Z !== null && !wt && (Z.f & 2097152) !== 0) {
      var g = (Er ??= /* @__PURE__ */ new Map()).get(d);
      Er.set(d, g === void 0 || g === f.wv ? f.wv : -1);
    }
    n && !c && (_i(d), Pi(d));
  } else de !== null && (f = de.get(e));
  if (a !== null && Ml(a, e, f === void 0 ? e.wv : f.wv), f !== void 0 && f !== e) {
    if (f.e) throw f.v;
    return f.v;
  }
  if ((e.f & 8388608) !== 0)
    throw e.v;
  return e.v;
}
function Ml(e, t, r) {
  var n = Di(e), a = n.deps;
  n.dv !== null && (a === null || !xr.call(a, t)) && (n.deps = a === null ? [t] : [...a, t], n.dv.push(r));
}
function Pi(e) {
  if (e.f |= 512, e.edges !== null)
    for (const t of e.edges)
      Mi(t, e), (t.f & 2) !== 0 && (t.f & 512) === 0 && (_i(
        /** @type {Derived} */
        t
      ), Pi(
        /** @type {Derived} */
        t
      ));
}
function Li(e) {
  var t = e.wv > mn ? void 0 : me?.reverted_values.get(e);
  if ((e.f & 2) === 0) return t;
  var r = (
    /** @type {Derived} */
    e
  ), n = (me ?? sn()).derived_cache, a = n.get(r);
  if (a !== void 0) return a;
  var i = t ?? de?.get(r), l = i === void 0 ? (r.f & 67108864) !== 0 : i.assigned, o = i === void 0 && !l ? r.dv : null, u = r.deps ?? [], f = l || o !== null, d = o?.length ?? u.length;
  i ??= {
    v: r.v,
    wv: r.wv,
    e: (r.f & 8388608) !== 0,
    assigned: (r.f & 67108864) !== 0
  };
  for (var c = 0; f && c < d; c++) {
    var g = Bi(u[c]);
    f = o === null ? g <= i.wv : g === o[c];
  }
  return f ? a = i : (En(r), a = Ci, i.wv < a.wv && !i.e && !a.e && r.equals.call(i, a.v) && (a.wv = i.wv)), n.set(r, a), a;
}
function Bi(e) {
  return (Li(e) ?? de?.get(e) ?? e).wv;
}
function pa(e) {
  var t = wt;
  try {
    return wt = !0, e();
  } finally {
    wt = t;
  }
}
function Nn(e) {
  return (de?.get(e) ?? e).v;
}
function Ma(e) {
  var t = Ut && e.wv <= mn ? me?.reverted_values.get(e) : void 0;
  return (t ?? de?.get(e) ?? e).v;
}
function Nt(e) {
  if (typeof e != "object" || e === null || pr in e || ei in e)
    return e;
  const t = li(e);
  if (t !== Ps && t !== Ls)
    return e;
  var r = /* @__PURE__ */ new Map(), n = cn(e), a = /* @__PURE__ */ Y(0), i = or, l = (u) => {
    if (or === i)
      return u();
    var f = Z, d = or;
    Ft(null), Oa(i);
    var c = u();
    return Ft(f), Oa(d), c;
  };
  n && r.set("length", /* @__PURE__ */ Y(
    /** @type {any[]} */
    e.length
  ));
  var o = (u, f) => l(() => {
    var d = f?.writable ? f.value : Je, c = /* @__PURE__ */ Y(d);
    try {
      c.v = Nt(d);
    } catch {
    }
    return c;
  });
  return new Proxy(
    /** @type {any} */
    e,
    {
      defineProperty(u, f, d) {
        (!("value" in d) || d.configurable === !1 || d.enumerable === !1 || d.writable === !1) && js(), Ir(a);
        var c = r.get(f);
        return c === void 0 ? l(() => {
          var g = /* @__PURE__ */ Y(d.value);
          return r.set(f, g), g;
        }) : qt(c, d.value, !0), !0;
      },
      deleteProperty(u, f) {
        Ir(a);
        var d = r.get(f);
        return d === void 0 && f in u && (d = o(f, Kt(u, f)), r.set(f, d)), d !== void 0 && (qt(d, Je), ka(a)), !0;
      },
      get(u, f, d) {
        if (f === pr)
          return e;
        var c = r.get(f), g = f in u;
        if (c === void 0 && (!g || Kt(u, f)?.writable) && (c = l(() => {
          var D = Nt(g ? u[f] : Je), A = /* @__PURE__ */ Y(D);
          return A;
        }), r.set(f, c)), c !== void 0) {
          var w = s(c);
          return w === Je ? void 0 : w;
        }
        return Reflect.get(u, f, d);
      },
      getOwnPropertyDescriptor(u, f) {
        this.has?.(u, f);
        var d = Reflect.getOwnPropertyDescriptor(u, f), c = r.get(f);
        if (c !== void 0) {
          var g = s(c);
          if (g === Je)
            return;
          if (d && "value" in d)
            d.value = g;
          else
            return {
              enumerable: !0,
              configurable: !0,
              value: g,
              writable: !0
            };
        }
        return d;
      },
      has(u, f) {
        if (f === pr)
          return !0;
        var d = r.get(f), c = d === void 0 && Reflect.has(u, f);
        if (d !== void 0 || (te !== null || Z !== null) && (!c || Kt(u, f)?.writable)) {
          d === void 0 && (d = l(() => {
            var w = c ? Nt(u[f]) : Je, D = /* @__PURE__ */ Y(w);
            return D;
          }), r.set(f, d));
          var g = s(d);
          return g !== Je;
        }
        return c;
      },
      set(u, f, d, c) {
        Ir(a);
        var g = r.get(f), w = f in u;
        if (n && f === "length")
          for (var D = d; D < Nn(
            /** @type {Source<number>} */
            g
          ); D += 1) {
            var A = r.get(D + "");
            A === void 0 && D in u && (A = o(D + "", Kt(u, D)), r.set(D + "", A)), A !== void 0 && qt(A, Je);
          }
        var h = Kt(u, f);
        if (g === void 0)
          (!w || h?.writable) && (g = o(f, h), qt(g, Nt(d)), r.set(f, g));
        else {
          w = Nn(g) !== Je;
          var S = l(() => Nt(d));
          qt(g, S);
        }
        if (h?.set && h.set.call(c, d), !w) {
          if (n && typeof f == "string") {
            var N = (
              /** @type {Source<number>} */
              r.get("length")
            ), O = Number(f);
            Number.isInteger(O) && O >= Nn(N) && qt(N, O + 1);
          }
          ka(a);
        }
        return !0;
      },
      ownKeys(u) {
        s(a);
        var f = Reflect.ownKeys(u).filter((g) => {
          var w = r.get(g);
          return w === void 0 || Ma(w) !== Je;
        });
        for (var [d, c] of r)
          Ma(c) !== Je && !(d in u) && f.push(d);
        return f;
      },
      setPrototypeOf() {
        Zs();
      }
    }
  );
}
function Pa(e) {
  try {
    if (e !== null && typeof e == "object" && pr in e)
      return e[pr];
  } catch {
  }
  return e;
}
function Vi(e, t) {
  return Object.is(Pa(e), Pa(t));
}
var La, Yi = oi, zi = oi;
function Pl() {
  if (La === void 0) {
    La = window;
    var e = Element.prototype, t = Node.prototype, r = Text.prototype;
    Yi = Kt(t, "firstChild").get, zi = Kt(t, "nextSibling").get, ya(e) && (e[Yn] = void 0, e[ti] = null, e[zn] = void 0, e.__e = void 0), ya(r) && (r[Un] = void 0);
  }
}
function Ll(e) {
  return document.createTextNode(e);
}
function Ur() {
  return document.createTextNode("");
}
function wr() {
  return document.createTextNode("");
}
// @__NO_SIDE_EFFECTS__
function ut(e) {
  return (
    /** @type {TemplateNode | null} */
    Yi.call(e)
  );
}
// @__NO_SIDE_EFFECTS__
function It(e) {
  return (
    /** @type {TemplateNode | null} */
    zi.call(e)
  );
}
function m(e, t) {
  if (!z)
    return /* @__PURE__ */ ut(e);
  var r = /* @__PURE__ */ ut(U);
  if (r === null)
    r = /** @type {TemplateNode} */
    Ot(U, Ur());
  else if (t && $t(r) !== Gr) {
    var n = Ur();
    return er(r, n), dt(n), n;
  }
  return t && bn(
    /** @type {Text} */
    r
  ), dt(r), r;
}
function Ie(e, t = !1) {
  if (!z) {
    var r = /* @__PURE__ */ ut(e);
    return Vl(r) && fr(r) === "" ? /* @__PURE__ */ It(r) : r;
  }
  if (t) {
    if ($t(U) !== Gr) {
      var n = Ur();
      return U && er(U, n), dt(n), n;
    }
    bn(
      /** @type {Text} */
      U
    );
  }
  return U;
}
function x(e, t = !1) {
  if (!z)
    return /* @__PURE__ */ ut(e);
  var r = m(e, t);
  return p(e), r;
}
function v(e, t = 1, r = !1) {
  let n = z ? U : e;
  for (var a; t--; )
    a = n, n = /** @type {TemplateNode} */
    /* @__PURE__ */ It(n);
  if (!z)
    return n;
  if (r) {
    if ($t(n) !== Gr) {
      var i = Ur();
      return n === null ? a && Yl(a, i) : er(n, i), dt(i), i;
    }
    bn(
      /** @type {Text} */
      n
    );
  }
  return dt(n), n;
}
function Ui(e) {
  e.textContent = "";
}
function Hi() {
  if (jt === null) return !1;
  var e = (
    /** @type {Effect} */
    te.f
  );
  return (e & 32768) !== 0;
}
function Gi(e, t, r) {
  return (
    /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
    document.createElement(e)
  );
}
function Hr() {
  return document.createDocumentFragment();
}
function Bl(e = "") {
  return document.createComment(e);
}
function qi(e, t, r = "") {
  if (t.startsWith("xlink:")) {
    e.setAttributeNS("http://www.w3.org/1999/xlink", t, r);
    return;
  }
  return e.setAttribute(t, r);
}
function bn(e) {
  if (
    /** @type {string} */
    e.nodeValue.length < 65536
  )
    return;
  let t = e.nextSibling;
  for (; t !== null && $t(t) === Gr; )
    t.remove(), e.nodeValue += /** @type {string} */
    t.nodeValue, t = e.nextSibling;
}
function Vl(e) {
  return e instanceof Comment;
}
function $t(e) {
  if (e != null)
    return e.nodeType;
}
function ga(e) {
  return e.nodeName;
}
function Ea(e) {
  return (
    /** @type {TemplateNode | null} */
    e.lastChild
  );
}
function Ki(e) {
  return (
    /** @type {TemplateNode | null} */
    e.parentNode
  );
}
function Ot(e, t) {
  return e.appendChild(t);
}
function er(e, t) {
  e.before(t);
}
function Yl(e, t) {
  e.after(t);
}
function ma(e) {
  e.remove();
}
function zl(e, t) {
  return (
    /** @type {ChildNode} */
    e.removeChild(t)
  );
}
function Ul(e, t) {
  e.nodeValue = t;
}
function fr(e) {
  return e.nodeValue;
}
function wn(e, t) {
  return e.getAttribute(t);
}
function xn(e, t) {
  e.removeAttribute(t);
}
function Zn(e, t) {
  return e.hasAttribute(t);
}
function Hl(e, t) {
  e.innerHTML = t;
}
function Wi(e, t) {
  return document.importNode(e, t);
}
function Gl(e, t, r, n) {
  e.addEventListener(t, r, n);
}
function ql(e, t, r, n) {
  e.style.setProperty(t, r, n);
}
function Kl(e, t) {
  e.style.removeProperty(t);
}
function Wl(e, t) {
  e.style.cssText = t;
}
function jl(e, t, r) {
  e.classList.toggle(t, r);
}
Pl();
const Zl = "5";
typeof window < "u" && ((globalThis.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add(Zl);
const Jl = ":host{display:block}.bar{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px}.bar.start{justify-content:flex-start;gap:8px}.tabs{display:flex;gap:6px;flex-wrap:wrap}.tab{min-height:var(--nx-tap, 44px);padding:0 16px;border-radius:var(--nx-radius-sm, 8px);border:1px solid transparent;background:transparent;color:var(--nx-muted, #697584);font:inherit;cursor:pointer}.tab:hover{color:var(--nx-ink, #18222e)}.tab.active{background:var(--nx-soft, #e7f2eb);color:var(--nx-accent, #286854);font-weight:600}.panel{background:var(--nx-panel, #fff);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius, 14px);padding:var(--nx-pad, 18px);margin-bottom:14px}h2,h3{margin:0 0 10px;font-size:1.05rem}.detail-title{font-size:1.2rem;display:flex;align-items:center;gap:10px;flex-wrap:wrap}.row{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin-bottom:14px}.card{background:var(--nx-panel, #fff);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius, 14px);padding:var(--nx-pad, 18px);display:flex;flex-direction:column;gap:2px;color:var(--nx-muted, #697584)}.num{font-size:1.8rem;font-weight:700;color:var(--nx-ink, #18222e)}.kv{display:grid;grid-template-columns:minmax(120px,max-content) 1fr;gap:6px 18px;margin:0}.kv dt{color:var(--nx-muted, #697584)}.kv dd{margin:0;overflow-wrap:anywhere}.mono{font-family:var(--nx-mono, ui-monospace, Menlo, monospace);font-size:.9em}.muted{color:var(--nx-muted, #697584)}.small{font-size:.85em;margin:8px 0 0}.list{margin:0;padding-left:18px}.badge{display:inline-block;padding:2px 10px;border-radius:99px;font-size:.8rem;font-weight:600;background:var(--nx-line, #e2e7ec);color:var(--nx-ink, #18222e)}.badge.ok{background:var(--nx-soft, #e7f2eb);color:var(--nx-accent, #286854)}.badge.warn{background:var(--nx-amberbg, #fff5e3);color:var(--nx-amber, #926117)}.badge.bad{background:var(--nx-redbg, #fdecea);color:var(--nx-red, #b3261e)}.meters{display:grid;gap:14px;margin-bottom:14px}.meter{height:10px;border-radius:99px;background:var(--nx-line, #e2e7ec);overflow:hidden;margin-top:4px}.meter span{display:block;height:100%;background:var(--nx-accent, #286854)}.table-wrap{overflow-x:auto}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--nx-line, #e2e7ec);vertical-align:top}th{color:var(--nx-muted, #697584);font-weight:600;font-size:.85rem}.link{display:inline-flex;align-items:flex-start;background:none;border:0;padding:0;min-height:44px;font:inherit;font-weight:600;color:var(--nx-accent, #286854);cursor:pointer;text-align:left}.link:hover{text-decoration:underline}.alert{background:var(--nx-redbg, #fdecea);color:var(--nx-red, #b3261e);border-radius:var(--nx-radius-sm, 8px);padding:12px 14px;margin:0 0 14px}.alert p{margin:0 0 8px}.btn{min-height:var(--nx-tap, 44px);padding:0 16px;border-radius:var(--nx-radius-sm, 8px);border:1px solid var(--nx-line, #e2e7ec);background:var(--nx-panel, #fff);color:var(--nx-ink, #18222e);font:inherit;cursor:pointer}.btn:hover{border-color:var(--nx-accent, #286854)}.btn:focus-visible,.tab:focus-visible,.link:focus-visible,select:focus-visible,.log:focus-visible{outline:2px solid var(--nx-accent, #286854);outline-offset:2px}.tail{display:flex;align-items:center;gap:8px;color:var(--nx-muted, #697584)}select{min-height:36px;border-radius:var(--nx-radius-sm, 8px);border:1px solid var(--nx-line, #e2e7ec);background:var(--nx-panel, #fff);color:var(--nx-ink, #18222e);font:inherit;padding:0 8px}.log{margin:10px 0 0;max-height:480px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;background:var(--nx-bg, #f5f6f8);border:1px solid var(--nx-line, #e2e7ec);border-radius:var(--nx-radius-sm, 8px);padding:12px;font-family:var(--nx-mono, ui-monospace, Menlo, monospace);font-size:.85rem}.app-row{overflow-wrap:anywhere}.app-row .link{align-items:center;font-size:1.04rem;overflow-wrap:anywhere}.identity,.controls,.symbol,.launch{display:flex;align-items:center;gap:10px}.identity,.identity>div{min-width:0}.controls{flex-wrap:wrap;margin-top:12px}.symbol{width:44px;height:44px;flex-shrink:0;justify-content:center;color:var(--nx-accent);background:var(--nx-soft);border-radius:var(--nx-radius-sm,8px)}.launch{text-decoration:none;color:var(--nx-accent);font-weight:600;box-sizing:border-box}.danger{color:var(--nx-red,#b3261e)}.confirm{padding:14px;margin-top:12px;background:var(--nx-bg);border-radius:var(--nx-radius-sm,8px)}.confirm input{display:block;margin-top:6px;max-width:100%;width:28em;box-sizing:border-box;padding:10px;border:1px solid var(--nx-line);border-radius:8px;font:inherit;color:inherit;background:var(--nx-panel)}button:disabled{opacity:.55;cursor:default}";
let Nr = null;
function Xl(e) {
  e && (Nr || (Nr = new CSSStyleSheet(), Nr.replaceSync(Jl)), e.adoptedStyleSheets.includes(Nr) || (e.adoptedStyleSheets = [...e.adoptedStyleSheets, Nr]));
}
function Ql(e) {
  return class extends e {
    constructor() {
      super(), Xl(this.$$shadowRoot ?? this.shadowRoot);
    }
  };
}
const eo = ["touchstart", "touchmove"];
function to(e) {
  return eo.includes(e);
}
const Ar = /* @__PURE__ */ Symbol("events"), Dn = /* @__PURE__ */ Symbol("propagation stopped at"), ji = /* @__PURE__ */ new Set(), Jn = /* @__PURE__ */ new Set();
function Ae(e, t, r) {
  (t[Ar] ??= {})[e] = r;
}
function Zi(e) {
  for (var t = 0; t < e.length; t++)
    ji.add(e[t]);
  for (var r of Jn)
    r(e);
}
const Jr = /* @__PURE__ */ new Map();
function ro(e) {
  var t = /* @__PURE__ */ new Set(), r = (n) => {
    for (var a = 0; a < n.length; a++) {
      var i = n[a];
      if (!t.has(i)) {
        t.add(i);
        var l = to(i);
        for (const f of [e, document]) {
          var o = Jr.get(f);
          o === void 0 && (o = /* @__PURE__ */ new Map(), Jr.set(f, o));
          var u = o.get(i);
          u === void 0 ? (f.addEventListener(i, Ba, { passive: l }), o.set(i, 1)) : o.set(i, u + 1);
        }
      }
    }
  };
  return r(_n(ji)), Jn.add(r), () => {
    for (var n of t)
      for (const l of [e, document]) {
        var a = (
          /** @type {Map<string, number>} */
          Jr.get(l)
        ), i = (
          /** @type {number} */
          a.get(n)
        );
        --i == 0 ? (l.removeEventListener(n, Ba), a.delete(n), a.size === 0 && Jr.delete(l)) : a.set(n, i);
      }
    Jn.delete(r);
  };
}
let An = null, Sn = !1;
function Ba(e) {
  var t = this, r = e.cancelBubble;
  if (!(r && e[Dn] === t)) {
    r || delete e[Dn];
    var n = (
      /** @type {Node} */
      t.ownerDocument
    ), a = e.type, i = e.composedPath?.() || [], l = (
      /** @type {null | Element} */
      i[0] || e.target
    );
    An = e, Sn || (Sn = !0, setTimeout(() => {
      Sn = !1, An = null;
    }));
    var o = 0, u = An === e && e[Ar];
    if (u) {
      var f = i.indexOf(u);
      if (f !== -1 && (t === document || t === /** @type {any} */
      window)) {
        e[Ar] = t;
        return;
      }
      var d = i.indexOf(t);
      if (d === -1)
        return;
      f <= d && (o = f);
    }
    if (l = /** @type {Element} */
    i[o] || e.target, l !== t) {
      Lr(e, "currentTarget", {
        configurable: !0,
        get() {
          return l || n;
        }
      });
      var c = Z, g = te;
      Ft(null), Qt(null);
      try {
        for (var w, D = []; l !== null && l !== t; ) {
          try {
            var A = l[Ar]?.[a];
            A != null && (!/** @type {any} */
            l.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
            // -> the target could not have been disabled because it emits the event in the first place
            e.target === l) && A.call(l, e);
          } catch (h) {
            w ? D.push(h) : w = h;
          }
          if (e.cancelBubble) {
            r || (e[Dn] = t);
            break;
          }
          o++, l = o < i.length ? (
            /** @type {Element} */
            i[o]
          ) : null;
        }
        if (w) {
          for (let h of D)
            queueMicrotask(() => {
              throw h;
            });
          throw w;
        }
      } finally {
        l = null, e[Ar] = t, delete e.currentTarget, Ft(c), Qt(g);
      }
    }
  }
}
const no = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
    /** @param {string} html */
    createHTML: (e) => e
  })
);
function ao(e) {
  return (
    /** @type {string} */
    no?.createHTML(e) ?? e
  );
}
function Ji(e) {
  var t = Gi("template");
  return Hl(t, ao(e.replaceAll("<!>", "<!---->"))), t.content;
}
function xt(e, t) {
  var r = (
    /** @type {Effect} */
    te
  );
  r.nodes === null && (r.nodes = { start: e, end: t, a: null, t: null });
}
// @__NO_SIDE_EFFECTS__
function b(e, t) {
  var r = (t & ni) !== 0, n, a = !e.startsWith("<!>");
  return () => {
    if (z)
      return xt(U, null), U;
    n === void 0 && (n = Ji(a ? e : "<!>" + e), r || (n = /** @type {TemplateNode} */
    /* @__PURE__ */ ut(n)));
    var i = (
      /** @type {TemplateNode} */
      Wi(n, !0)
    );
    if (r) {
      var l = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ ut(i)
      ), o = (
        /** @type {TemplateNode} */
        Ea(i)
      );
      xt(l, o);
    } else
      xt(i, i);
    return i;
  };
}
// @__NO_SIDE_EFFECTS__
function io(e, t, r = "svg") {
  var n = !e.startsWith("<!>"), a = (t & ni) !== 0, i = `<${r}>${n ? e : "<!>" + e}</${r}>`, l;
  return () => {
    if (z)
      return xt(U, null), U;
    if (!l) {
      var o = (
        /** @type {DocumentFragment} */
        Ji(i)
      ), u = (
        /** @type {Element} */
        /* @__PURE__ */ ut(o)
      );
      if (a)
        for (l = Hr(); /* @__PURE__ */ ut(u); )
          Ot(
            l,
            /** @type {TemplateNode} */
            /* @__PURE__ */ ut(u)
          );
      else
        l = /** @type {Element} */
        /* @__PURE__ */ ut(u);
    }
    var f = (
      /** @type {TemplateNode} */
      Wi(l, !0)
    );
    if (a) {
      var d = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ ut(f)
      ), c = (
        /** @type {TemplateNode} */
        Ea(f)
      );
      xt(d, c);
    } else
      xt(f, f);
    return f;
  };
}
// @__NO_SIDE_EFFECTS__
function Ht(e, t) {
  return /* @__PURE__ */ io(e, t, "svg");
}
function Xi(e = "") {
  if (!z) {
    var t = Ll(e + "");
    return xt(t, t), t;
  }
  var r = U;
  return $t(r) !== Gr ? (er(r, r = Ur()), dt(r)) : bn(
    /** @type {Text} */
    r
  ), xt(r, r), r;
}
function Fn() {
  if (z)
    return xt(U, null), U;
  var e = Hr(), t = Bl(""), r = wr();
  return Ot(e, t), Ot(e, r), xt(t, r), e;
}
function _(e, t) {
  if (z) {
    var r = (
      /** @type {Effect & { nodes: EffectNodes }} */
      te
    );
    ((r.f & 32768) === 0 || r.nodes.end === null) && (r.nodes.end = U), vn();
    return;
  }
  e !== null && er(
    e,
    /** @type {Node} */
    t
  );
}
var so = 589824;
class lo {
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
  #r = z ? U : null;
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
  #y = !1;
  /**
   * User effects created inside this boundary. They will run when the boundary is revealed
   * @type {Effect[]}
   */
  #f = [];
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
  constructor(t, r, n, a) {
    this.#e = t, this.#t = r, this.#a = (i) => {
      var l = (
        /** @type {Effect} */
        te
      );
      l.b = this, l.f |= 128, n(i);
    }, this.parent = /** @type {Effect} */
    te.b, this.transform_error = a ?? this.parent?.transform_error ?? ((i) => i), this.#i = oa(() => {
      if (z) {
        const i = ta(
          /** @type {TemplateNode} */
          this.#r
        );
        if (vn(), i.startsWith(Hn)) {
          const o = JSON.parse(i.slice(Hn.length));
          this.#d(o);
        } else
          this.#c();
      } else
        this.#p();
    }, so), z && (this.#e = U);
  }
  #c() {
    var t = z;
    try {
      this.#s = Jt(() => this.#a(this.#e));
    } catch (r) {
      t && Dt(!0), this.error(r);
    }
  }
  /**
   * @param {unknown} error The deserialized error from the server's hydration comment
   */
  #d(t) {
    const r = this.#t.failed, { reset: n, invoke_onerror: a } = this.#h(t);
    pn(a), r && (this.#l = Jt(() => {
      r(
        this.#e,
        () => t,
        () => n
      );
    }));
  }
  /**
   * Creates the `reset` function for a failed boundary, along with a function
   * that invokes `onerror` with it (if provided)
   * @param {unknown} error
   * @returns {{ reset: () => void, invoke_onerror: () => void }}
   */
  #h(t) {
    var r = !1, n = !1;
    const a = () => {
      if (!this.#v()) {
        if (r) {
          Is();
          return;
        }
        r = !0, n && Xs(), this.#l !== null && br(this.#l, () => {
          this.#l = null;
        }), this.#g(() => {
          this.#p();
        });
      }
    };
    return { reset: a, invoke_onerror: () => {
      if (!this.#v())
        try {
          n = !0, this.#t.onerror?.(t, a), n = !1;
        } catch (l) {
          hn(l, this.#i && this.#i.parent);
        }
    } };
  }
  #v() {
    return (this.#i.f & 33570816) !== 0;
  }
  #b() {
    this.#t.pending;
  }
  #p() {
    try {
      this.local_pending_count = 0, this.#s = Jt(() => {
        this.#a(this.#e);
      });
      const n = ra ? this.#t.pending : void 0;
      var t = Tt.ensure(), r;
      n && this.is_ready(t);
    } catch (n) {
      this.error(n);
    }
  }
  /**
   * Defer an effect inside a pending boundary until the boundary resolves
   * @param {Effect} effect
   */
  defer_effect(t) {
    this.#f.push(t);
  }
  /**
   * @template T
   * @param {() => T} fn
   */
  #g(t) {
    var r = te, n = Z, a = at;
    Qt(this.#i), Ft(this.#i), tn(this.#i.ctx);
    try {
      return Tt.ensure(), t();
    } finally {
      Qt(r), Ft(n), tn(a);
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
    this.is_pending = !1, this.#n && br(this.#n, () => {
      this.#n = null;
    }), this.#u && (er(this.#e, this.#u), this.#u = null);
  }
  /**
   * @param {Effect[]} queue
   */
  queue_effects(t) {
    for (const r of this.#f)
      nt(r, 2048), t.push(r);
    this.#f.length = 0;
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
  #w(t) {
  }
}
function E(e, t) {
  var r = t == null ? "" : typeof t == "object" ? `${t}` : t;
  r !== /** @type {any} */
  (e[Un] ??= fr(e)) && (e[Un] = r, Ul(e, `${r}`));
}
function Qi(e, t) {
  return es(e, t);
}
function oo(e, t) {
  t.intro = t.intro ?? !1;
  const r = t.target, n = z, a = U;
  try {
    for (var i = /* @__PURE__ */ ut(r); i && ($t(i) !== qr || fr(i) !== ai); )
      i = /* @__PURE__ */ It(i);
    if (!i)
      throw Xt;
    Dt(!0), dt(
      /** @type {Comment} */
      i
    );
    const l = es(e, { ...t, anchor: i });
    return Dt(!1), /**  @type {Exports} */
    l;
  } catch (l) {
    if (l instanceof Error && l.message.split(`
`).some((o) => o.startsWith("https://svelte.dev/e/")))
      throw l;
    return l !== Xt && console.warn("Failed to hydrate: ", l), t.recover === !1 && Ws(), Ui(r), Dt(!1), Qi(e, t);
  } finally {
    Dt(n), dt(a);
  }
}
function es(e, t) {
  return uo(e, t);
}
function uo(e, { target: t, anchor: r, props: n = {}, events: a, context: i, intro: l = !0, transformError: o, renderer: u }) {
  var f = void 0, d = xl(() => {
    var c = r ?? /** @type {Text} */
    Ot(
      /** @type {Node} */
      t,
      wr()
    );
    new lo(
      /** @type {TemplateNode} */
      c,
      {
        pending: () => {
        }
      },
      (w) => {
        aa({});
        var D = (
          /** @type {ComponentContext} */
          at
        );
        if (i && (D.c = i), a && (n.$$events = a), z && xt(
          /** @type {TemplateNode} */
          w,
          null
        ), f = e(w, n) || sa(), z && (te.nodes.end = U, U === null || $t(U) !== qr || fr(U) !== ea))
          throw dn(), Xt;
        ia();
      },
      o
    );
    var g = u ? null : ro(
      /** @type {EventTarget} */
      t
    );
    return () => {
      if (g?.(), c !== r) {
        var w = Ki(
          /** @type {Node} */
          c
        );
        w && zl(
          w,
          /** @type {ChildNode} */
          c
        );
      }
    };
  });
  return Xn.set(f, d), f;
}
let Xn = /* @__PURE__ */ new WeakMap();
function fo(e, t) {
  const r = Xn.get(e);
  return r ? (Xn.delete(e), r(t)) : Promise.resolve();
}
class vo {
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
  constructor(t, r = !0) {
    this.anchor = t, this.#i = r, this.#s = ci;
  }
  /**
   * @param {Batch} batch
   */
  #n = (t) => {
    if (this.#e.has(t)) {
      var r = (
        /** @type {Key} */
        this.#e.get(t)
      ), n = this.#r.get(r);
      if (n)
        on(n), this.#a.delete(r);
      else {
        var a = this.#t.get(r);
        a && (on(a.effect), this.#r.set(r, a.effect), this.#t.delete(r), ma(
          /** @type {ChildNode} */
          Ea(a.fragment)
        ), er(this.anchor, a.fragment), n = a.effect, n.f &= -33554433);
      }
      this.#l(t);
      for (const [i, l] of this.#r) {
        if (i === r || this.#a.has(i)) continue;
        const o = () => {
          if (Array.from(this.#e.values()).includes(i)) {
            var f = Hr();
            Ti(l, f), Ot(f, wr()), this.#t.set(i, { effect: l, fragment: f });
          } else
            pt(l);
          this.#a.delete(i), this.#r.delete(i);
        };
        this.#i || !n ? (this.#a.add(i), br(l, o, !1)) : o();
      }
    }
  };
  /**
   * @param {Batch} batch
   */
  #l = (t) => {
    for (const n of this.#e.keys())
      (n === t || !n.linked) && this.#e.delete(n);
    const r = Array.from(this.#e.values());
    for (const [n, a] of this.#t)
      r.includes(n) || (pt(a.effect), this.#t.delete(n));
  };
  /**
   *
   * @param {any} key
   * @param {null | ((target: TemplateNode) => void)} fn
   */
  ensure(t, r) {
    var n = (
      /** @type {Batch} */
      fe
    ), a = Hi();
    if (r && !this.#r.has(t) && !this.#t.has(t))
      if (a) {
        var i = Hr(), l = wr();
        Ot(i, l);
        var o = Jt(() => r(l));
        o.f |= 33554432, n.unskip_new_effect(o), this.#t.set(t, { effect: o, fragment: i });
      } else
        this.#r.set(
          t,
          Jt(() => r(this.anchor))
        );
    if (this.#e.set(n, t), a) {
      for (const [f, d] of this.#r)
        f === t ? n.unskip_effect(d) : n.skip_effect(d);
      for (const [f, d] of this.#t)
        f === t ? n.unskip_effect(d.effect) : n.skip_effect(d.effect);
      n.oncommit(this.#n), n.ondiscard(this.#l);
    } else if (z && (this.anchor = U), this.#n(n), n !== null && n.has_skipped_branches) {
      var u = this.#r.get(t);
      u !== void 0 && n.unskip_effect(u);
    }
  }
}
function V(e, t, r = !1) {
  var n;
  z && (n = U, vn());
  var a = new vo(e), i = r ? 65536 : 0;
  function l(o, u) {
    if (z) {
      var f = ta(
        /** @type {TemplateNode} */
        n
      );
      if (o !== parseInt(f.substring(1))) {
        var d = Gn();
        dt(d), a.anchor = d, Dt(!1), a.ensure(o, u), Dt(!0);
        return;
      }
    }
    a.ensure(o, u);
  }
  oa(() => {
    var o = !1;
    t((u, f = 0) => {
      o = !0, l(f, u);
    }), o || l(-1, null);
  }, i);
}
const Va = [...` 	
\r\f \v\uFEFF`];
function co(e, t, r) {
  var n = e == null ? "" : "" + e;
  if (t && (n = n ? n + " " + t : t), r) {
    for (var a of Object.keys(r))
      if (r[a])
        n = n ? n + " " + a : a;
      else if (n.length)
        for (var i = a.length, l = 0; (l = n.indexOf(a, l)) >= 0; ) {
          var o = l + i;
          (l === 0 || Va.includes(n[l - 1])) && (o === n.length || Va.includes(n[o])) ? n = (l === 0 ? "" : n.substring(0, l)) + n.substring(o + 1) : l = o;
        }
  }
  return n === "" ? null : n;
}
function Ya(e, t = !1) {
  var r = t ? " !important;" : ";", n = "";
  for (var a of Object.keys(e)) {
    var i = e[a];
    i != null && i !== "" && (n += " " + a + ": " + i + r);
  }
  return n;
}
function _o(e, t) {
  if (t) {
    var r = "", n, a;
    return Array.isArray(t) ? (n = t[0], a = t[1]) : n = t, n && (r += Ya(n)), a && (r += Ya(a, !0)), r = r.trim(), r === "" ? null : r;
  }
  return String(e);
}
function Vt(e, t) {
  return t;
}
function ho(e, t, r) {
  for (var n = [], a = t.length, i, l = 0; l < a; l++) {
    let d = t[l];
    br(
      d,
      () => {
        if (i) {
          if (i.pending.delete(d), i.done.add(d), i.pending.size === 0) {
            var c = (
              /** @type {Set<EachOutroGroup>} */
              e.outrogroups
            );
            Qn(e, _n(i.done)), c.delete(i), c.size === 0 && (e.outrogroups = null);
          }
        } else
          n.push(d);
      },
      !1
    );
  }
  if (n.length === a) {
    var o = r !== null && e.pending.size === 0;
    if (o) {
      var u = (
        /** @type {Element} */
        r
      ), f = (
        /** @type {Element} */
        Ki(u)
      );
      Ui(f), Ot(f, u), e.items.clear();
    }
    Qn(e, t, !o);
  } else {
    i = {
      pending: new Set(t),
      done: new Set(n)
    };
    for (const d of n)
      i.pending.delete(d);
    (e.outrogroups ??= /* @__PURE__ */ new Set()).add(i);
  }
}
function ts(e) {
  var t = /* @__PURE__ */ new Set();
  for (const r of e.pending.values())
    for (const n of r)
      t.add(
        /** @type {EachItem} */
        e.items.get(n).e
      );
  return t;
}
function Qn(e, t, r = !0) {
  for (var n = e.pending.size > 0 ? ts(e) : void 0, a = 0; a < t.length; a++) {
    var i = t[a];
    if (n?.has(i)) {
      i.f |= 33554432;
      const l = Hr();
      Ti(i, l), i !== e.effect.last && (bt(e, i.prev, i.next), bt(e, e.effect.last, i), bt(e, i, null));
    } else
      pt(t[a], r);
  }
}
function po(e, t) {
  if (e.outrogroups !== null) {
    for (const r of e.outrogroups)
      if (r.pending.has(t) || r.done.has(t)) return !0;
  }
  return !1;
}
var za = /* @__PURE__ */ new WeakMap(), Ua = {};
function Ha() {
  var e = za.get(Ua);
  if (e) return e;
  var t = wr();
  return za.set(Ua, t), t;
}
function rt(e, t, r, n, a, i = null) {
  var l = e, o = /* @__PURE__ */ new Map(), u = (t & ri) !== 0;
  if (u) {
    var f = (
      /** @type {Element} */
      e
    );
    l = z ? dt(/* @__PURE__ */ ut(f)) : (
      /** @type {Text} */
      Ot(f, wr())
    );
  }
  z && vn();
  var d = null, c = /* @__PURE__ */ il(() => {
    var O = r();
    return (
      /** @type {V[]} */
      cn(O) ? O : O == null ? [] : _n(O)
    );
  }), g = /* @__PURE__ */ new Map(), w = !0;
  function D(O) {
    if ((N.effect.f & 16384) === 0) {
      N.pending.delete(O);
      var R = s(c);
      N.fallback = d, go(N, R, l, t, n), d !== null && (R.length === 0 ? (d.f & 33554432) === 0 ? on(d) : (d.f ^= 33554432, Sr(d, null, l)) : br(d, () => {
        d = null;
      })), h();
    }
  }
  function A(O) {
    N.pending.delete(O), (N.effect.f & 16384) === 0 && h();
  }
  function h() {
    for (var O, R = N.effect.last; R !== null; ) {
      var we = R.prev;
      if ((R.f & 32) !== 0 && R !== d) {
        if ((R.f & 33554432) === 0) break;
        O ??= ts(N), !O.has(R) && !po(N, R) && pt(R);
      }
      R = we;
    }
  }
  var S = oa(() => {
    var O = (
      /** @type {V[]} */
      s(c)
    ), R = O.length;
    let we = !1;
    if (z) {
      var Ge = ta(l) === ii;
      Ge !== (R === 0) && (l = Gn(), dt(l), Dt(!1), we = !0);
    }
    for (var Ce = /* @__PURE__ */ new Set(), re = (
      /** @type {Batch} */
      fe
    ), qe = Hi(), Ke = 0; Ke < R; Ke += 1) {
      z && $t(U) === qr && fr(U) === ea && (l = /** @type {Comment} */
      U, we = !0, Dt(!1));
      var $e = O[Ke], Rt = n($e, Ke), We = w ? null : o.get(Rt);
      We ? (We.v && an(We.v, $e), We.i && an(We.i, Ke), qe && re.unskip_effect(We.e)) : (We = Eo(
        o,
        w ? l : Ha(),
        $e,
        Rt,
        Ke,
        a,
        t,
        r
      ), w || (We.e.f |= 33554432, qe && re.unskip_new_effect(We.e)), o.set(Rt, We)), Ce.add(Rt);
    }
    if (R === 0 && i && !d && (w ? d = Jt(() => i(l)) : (d = Jt(() => i(Ha())), d.f |= 33554432, qe && re.unskip_new_effect(d))), qe && d !== null && (R === 0 ? re.unskip_effect(d) : re.skip_effect(d)), R > Ce.size && Us(), z && R > 0 && dt(Gn()), !w) {
      if (g.set(re, Ce), qe) {
        for (const [tr, dr] of o)
          Ce.has(tr) || re.skip_effect(dr.e);
        re.oncommit(D), re.ondiscard(A);
      } else if (D(re), re !== null && re.has_skipped_branches) {
        for (const tr of Ce) {
          var yt = o.get(tr);
          yt !== void 0 && re.unskip_effect(yt.e);
        }
        R === 0 && d !== null && re.unskip_effect(d);
      }
    }
    we && Dt(!0), s(c);
  }), N = { effect: S, flags: t, items: o, pending: g, outrogroups: null, fallback: d };
  w = !1, z && (l = U);
}
function Dr(e) {
  for (; e !== null && (e.f & 32) === 0; )
    e = e.next;
  return e;
}
function go(e, t, r, n, a) {
  var i = (n & Ds) !== 0, l = t.length, o = e.items, u = Dr(e.effect.first), f, d = null, c, g = [], w = [], D, A, h, S;
  if (i)
    for (S = 0; S < l; S += 1)
      D = t[S], A = a(D, S), h = /** @type {EachItem} */
      o.get(A).e, (h.f & 33554432) === 0 && (h.nodes?.a?.measure(), (c ??= /* @__PURE__ */ new Set()).add(h));
  for (S = 0; S < l; S += 1) {
    if (D = t[S], A = a(D, S), h = /** @type {EachItem} */
    o.get(A).e, e.outrogroups !== null)
      for (const $e of e.outrogroups)
        $e.pending.delete(h), $e.done.delete(h);
    if ((h.f & 8192) !== 0 && (on(h), i && (h.nodes?.a?.unfix(), (c ??= /* @__PURE__ */ new Set()).delete(h))), (h.f & 33554432) !== 0)
      if (h.f ^= 33554432, h === u)
        Sr(h, null, r);
      else {
        var N = d ? d.next : u;
        h === e.effect.last && (e.effect.last = h.prev), h.prev && (h.prev.next = h.next), h.next && (h.next.prev = h.prev), bt(e, d, h), bt(e, h, N), Sr(h, N, r), d = h, g = [], w = [], u = Dr(d.next);
        continue;
      }
    if (h !== u) {
      if (f !== void 0 && f.has(h)) {
        if (g.length < w.length) {
          var O = w[0], R;
          d = O.prev;
          var we = g[0], Ge = g[g.length - 1];
          for (R = 0; R < g.length; R += 1)
            Sr(g[R], O, r);
          for (R = 0; R < w.length; R += 1)
            f.delete(w[R]);
          bt(e, we.prev, Ge.next), bt(e, d, we), bt(e, Ge, O), u = O, d = Ge, S -= 1, g = [], w = [];
        } else
          f.delete(h), Sr(h, u, r), bt(e, h.prev, h.next), bt(e, h, d === null ? e.effect.first : d.next), bt(e, d, h), d = h;
        continue;
      }
      for (g = [], w = []; u !== null && u !== h; )
        (f ??= /* @__PURE__ */ new Set()).add(u), w.push(u), u = Dr(u.next);
      if (u === null)
        continue;
    }
    (h.f & 33554432) === 0 && g.push(h), d = h, u = Dr(h.next);
  }
  if (e.outrogroups !== null) {
    for (const $e of e.outrogroups)
      $e.pending.size === 0 && (Qn(e, _n($e.done)), e.outrogroups?.delete($e));
    e.outrogroups.size === 0 && (e.outrogroups = null);
  }
  if (u !== null || f !== void 0) {
    var Ce = [];
    if (f !== void 0)
      for (h of f)
        (h.f & 8192) === 0 && Ce.push(h);
    for (; u !== null; )
      (u.f & 8192) === 0 && u !== e.fallback && Ce.push(u), u = Dr(u.next);
    var re = Ce.length;
    if (re > 0) {
      var qe = (n & ri) !== 0 && l === 0 ? r : null;
      if (i) {
        for (S = 0; S < re; S += 1) {
          var Ke = Ce[S].nodes?.a;
          Ke?.measure(), Ke?.capture_size();
        }
        for (S = 0; S < re; S += 1) Ce[S].nodes?.a?.set_position();
        for (S = 0; S < re; S += 1) Ce[S].nodes?.a?.set_transform();
      }
      ho(e, Ce, qe);
    }
  }
  i && pn(() => {
    if (c !== void 0)
      for (h of c)
        h.nodes?.a?.apply();
  });
}
function Eo(e, t, r, n, a, i, l, o) {
  var u = (l & ks) !== 0 ? (l & As) === 0 ? /* @__PURE__ */ hi(r, !1, !1) : nn(r) : null, f = (l & Ns) !== 0 ? nn(a) : null;
  return {
    v: u,
    i: f,
    e: Jt(() => (i(t, u ?? r, f ?? a, o), () => {
      e.delete(n);
    }))
  };
}
function Sr(e, t, r) {
  if (e.nodes)
    for (var n = e.nodes.start, a = e.nodes.end, i = t && (t.f & 33554432) === 0 ? (
      /** @type {EffectNodes} */
      t.nodes.start
    ) : r; n !== null; ) {
      var l = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ It(n)
      );
      if (er(i, n), n === a)
        return;
      n = l;
    }
}
function bt(e, t, r) {
  t === null ? e.effect.first = r : t.next = r, r === null ? e.effect.last = t : r.prev = t;
}
function Fr(e, t, r, n, a, i) {
  var l = (
    /** @type {any} */
    e[Yn]
  );
  if (z || l !== r || l === void 0 || // for edge case of `class={undefined}`
  // custom renderers only deal in attributes, so rather than toggling individual classes
  // (which would mean editing the `class` attribute), always set the whole thing
  na) {
    var o = co(r, n, i);
    (!z || o !== wn(e, "class")) && (o == null ? xn(e, "class") : e.className = o), e[Yn] = r;
  } else if (i && a !== i)
    for (var u in i) {
      var f = !!i[u];
      (a == null || f !== !!a[u]) && jl(
        /** @type {HTMLElement} */
        e,
        u,
        f
      );
    }
  return i;
}
function On(e, t = {}, r, n) {
  for (var a in r) {
    var i = r[a];
    t[a] !== i && (r[a] == null ? Kl(
      /** @type {HTMLElement} */
      e,
      a
    ) : ql(
      /** @type {HTMLElement} */
      e,
      a,
      i,
      n
    ));
  }
}
function Ga(e, t, r, n) {
  var a = (
    /** @type {any} */
    e[zn]
  );
  if (z || a !== t || na) {
    var i = _o(t, n);
    (!z || i !== wn(e, "style")) && (i == null ? xn(e, "style") : Wl(
      /** @type {HTMLElement} */
      e,
      i
    )), e[zn] = t;
  } else n && (Array.isArray(n) ? (On(e, r?.[0], n[0]), On(e, r?.[1], n[1], "important")) : On(e, r, n));
  return n;
}
function mo(e, t) {
  t ? Zn(e, "selected") || qi(e, "selected", "") : xn(e, "selected");
}
function bo(e, t) {
  var r = e.__defaultValue, n = e.multiple, a = n ? r ?? [] : null;
  if (!(n && !cn(a))) {
    e.selectedIndex;
    for (var i of e.options) {
      var l = mr(i);
      mo(
        i,
        n ? (
          /** @type {any[]} */
          a.includes(l)
        ) : Vi(l, r)
      );
    }
  }
}
function rs(e, t, r = !1) {
  if (e.multiple) {
    if (t == null)
      return;
    if (!cn(t))
      return Os();
    for (var n of e.options)
      n.selected = t.includes(mr(n));
    return;
  }
  for (n of e.options) {
    var a = mr(n);
    if (Vi(a, t)) {
      n.selected = !0;
      return;
    }
  }
  (!r || t !== void 0) && (e.selectedIndex = -1);
}
function wo(e) {
  var t = new MutationObserver((r) => {
    r.every(To) || ("__defaultValue" in e && bo(e), "__value" in e && rs(e, e.__value));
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
  }), bl(() => {
    t.disconnect();
  });
}
function xo(e, t, r = t) {
  var n = /* @__PURE__ */ new WeakSet(), a = !0;
  yi(e, "change", (i) => {
    var l = i ? "[selected]" : ":checked", o;
    if (e.multiple)
      o = [].map.call(e.querySelectorAll(l), mr);
    else {
      var u = e.querySelector(l) ?? // will fall back to first non-disabled option if no option is selected
      e.querySelector("option:not([disabled])");
      o = u && mr(u);
    }
    r(o), e.__value = o, fe !== null && n.add(fe);
  }), Ei(() => {
    var i = t();
    if (!(e === document.activeElement && n.has(
      /** @type {Batch} */
      He
    ))) {
      if (rs(e, i, a), a && i === void 0) {
        var l = e.querySelector(":checked");
        l !== null && (i = mr(l), r(i));
      }
      e.__value = i, a = !1;
    }
  });
}
function mr(e) {
  return "__value" in e ? e.__value : e.value;
}
function To(e) {
  if (
    /** @type {Element} */
    e.target.closest("selectedcontent") !== null
  )
    return !0;
  if (e.type === "childList") {
    var t = [...e.addedNodes, ...e.removedNodes];
    return t.length > 0 && t.every((r) => r.nodeName === "SELECTEDCONTENT");
  }
  return !1;
}
const Ro = /* @__PURE__ */ Symbol("is custom element"), yo = /* @__PURE__ */ Symbol("is html"), Co = Cs ? "link" : "LINK";
function qa(e) {
  if (z) {
    var t = !1, r = () => {
      if (!t) {
        if (t = !0, Zn(e, "value")) {
          var n = e.value;
          _t(e, "value", null), e.value = n;
        }
        if (Zn(e, "checked")) {
          var a = e.checked;
          _t(e, "checked", null), e.checked = a;
        }
      }
    };
    e[Or] = r, pn(r), Ri();
  }
}
function _t(e, t, r, n) {
  var a = ko(e);
  if (!(z && (a[t] = wn(e, t), t === "src" || t === "srcset" || t === "href" && ga(e) === Co))) {
    var i = a[t];
    i !== (a[t] = r) && (r == null ? xn(e, t) : typeof r != "string" && No(e).has(t) ? e[t] = r : z && (typeof r == "number" || typeof r == "boolean") && i === String(r) || qi(e, t, r));
  }
}
function ko(e) {
  return (
    /** @type {Record<string | symbol, unknown>} **/
    /** @type {any} */
    e[ti] ??= {
      [Ro]: ga(e).includes("-"),
      [yo]: e.namespaceURI === Ss
    }
  );
}
var Ka = /* @__PURE__ */ new Map();
function No(e) {
  var t = wn(e, "is"), r = t || ga(e), n = Ka.get(r);
  if (n) return n;
  n = /* @__PURE__ */ new Set(), (!customElements || !(t || r.includes("-")) || customElements.get(t || r.toLowerCase())) && Ka.set(r, n);
  for (var a, i = e, l = Element.prototype; l !== i; ) {
    a = Ms(i);
    for (var o in a)
      a[o].set && // better safe than sorry, we don't want spread attributes to mess with HTML content
      o !== "innerHTML" && o !== "textContent" && o !== "innerText" && n.add(o);
    i = li(i);
  }
  return n;
}
function Wa(e, t, r = t) {
  var n = /* @__PURE__ */ new WeakSet();
  yi(e, "input", async (a) => {
    var i = a ? e.defaultValue : e.value;
    if (i = In(e) ? $n(i) : i, r(i), fe !== null && n.add(fe), await $l(), i !== (i = t())) {
      var l = e.selectionStart, o = e.selectionEnd, u = e.value.length;
      if (e.value = i ?? "", o !== null) {
        var f = e.value.length;
        l === o && o === u && f > u ? (e.selectionStart = f, e.selectionEnd = f) : (e.selectionStart = l, e.selectionEnd = Math.min(o, f));
      }
    }
  }), // If we are hydrating and the value has since changed,
  // then use the updated value from the input instead.
  (z && e.defaultValue !== e.value || // If defaultValue is set, then value == defaultValue
  // TODO Svelte 6: remove input.value check and set to empty string?
  pa(t) == null && e.value) && (r(In(e) ? $n(e.value) : e.value), fe !== null && n.add(fe)), la(() => {
    var a = t();
    e === document.activeElement && n.has(
      /** @type {Batch} */
      He
    ) || In(e) && a === $n(e.value) || e.type === "date" && !a && !e.value || a !== e.value && (e.value = a ?? "");
  });
}
function In(e) {
  var t = e.type;
  return t === "number" || t === "range";
}
function $n(e) {
  return e === "" ? null : +e;
}
function Mn(e, t) {
  return e === t || e?.[pr] === t;
}
function Do(e = sa(), t, r, n) {
  var a = (
    /** @type {ComponentContext} */
    at.r
  ), i = (
    /** @type {Effect} */
    te
  );
  return Ei(() => {
    var l, o;
    return la(() => {
      l = o, o = [], pa(() => {
        Mn(r(...o), e) || (t(e, ...o), l && Mn(r(...l), e) && t(null, ...l));
      });
    }), () => {
      let u = i;
      for (; u !== a && u.parent !== null && u.parent.f & 33554432; )
        u = u.parent;
      const f = () => {
        o && Mn(r(...o), e) && t(null, ...o);
      }, d = u.teardown;
      u.teardown = () => {
        f(), d?.();
      };
    };
  }), e;
}
function lr(e, t, r, n) {
  var a = (
    /** @type {V} */
    n
  ), i = !0, l = () => (i && (i = !1, a = /** @type {V} */
  n), a), o;
  o = /** @type {V} */
  e[t], o === void 0 && n !== void 0 && (o = l());
  var u;
  u = () => {
    var c = (
      /** @type {V} */
      e[t]
    );
    return c === void 0 ? l() : (i = !0, c);
  };
  var f = /* @__PURE__ */ gn(u), d = (
    /** @type {Effect} */
    te
  );
  return (
    /** @type {() => V} */
    (function(c, g) {
      if (arguments.length > 0) {
        const w = g ? s(f) : c;
        return T(f, w), a !== void 0 && (a = w), c;
      }
      return (d.f & 16384) !== 0 ? f.v : s(f);
    })
  );
}
function Ao(e) {
  return new So(e);
}
class So {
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
    var r = /* @__PURE__ */ new Map(), n = (l, o) => {
      var u = /* @__PURE__ */ hi(o, !1, !1);
      return r.set(l, u), u;
    };
    const a = new Proxy(
      { ...t.props || {}, $$events: {} },
      {
        get(l, o) {
          return s(r.get(o) ?? n(o, Reflect.get(l, o)));
        },
        has(l, o) {
          return o === ys ? !0 : (s(r.get(o) ?? n(o, Reflect.get(l, o))), Reflect.has(l, o));
        },
        set(l, o, u) {
          return T(r.get(o) ?? n(o, u), u), Reflect.set(l, o, u);
        }
      }
    ), i = {
      target: t.target,
      anchor: t.anchor,
      props: a,
      context: t.context,
      intro: t.intro ?? !1,
      recover: t.recover,
      transformError: t.transformError
    };
    this.#r = t.hydrate ? oo(t.component, i) : Qi(t.component, i), (!t?.props?.$$host || t.sync === !1) && Yt(), this.#e = a.$$events;
    for (const l of Object.keys(this.#r))
      l === "$set" || l === "$destroy" || l === "$on" || Lr(this, l, {
        get() {
          return this.#r[l];
        },
        /** @param {any} value */
        set(o) {
          this.#r[l] = o;
        },
        enumerable: !0
      });
    this.#r.$set = /** @param {Record<string, any>} next */
    (l) => {
      Object.assign(a, l);
    }, this.#r.$destroy = () => {
      fo(this.#r);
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
  $on(t, r) {
    this.#e[t] = this.#e[t] || [];
    const n = (...a) => r.call(this, ...a);
    return this.#e[t].push(n), () => {
      this.#e[t] = this.#e[t].filter(
        /** @param {any} fn */
        (a) => a !== n
      );
    };
  }
  $destroy() {
    this.#r.$destroy();
  }
}
let ns;
typeof HTMLElement == "function" && (ns = class extends HTMLElement {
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
  constructor(e, t, r) {
    super(), this.$$ctor = e, this.$$s = t, r && (this.$$shadowRoot = this.attachShadow(r));
  }
  /**
   * @param {string} type
   * @param {EventListenerOrEventListenerObject} listener
   * @param {boolean | AddEventListenerOptions} [options]
   */
  addEventListener(e, t, r) {
    if (this.$$l[e] = this.$$l[e] || [], this.$$l[e].push(t), this.$$c) {
      const n = this.$$c.$on(e, t);
      this.$$l_u.set(t, n);
    }
    super.addEventListener(e, t, r);
  }
  /**
   * @param {string} type
   * @param {EventListenerOrEventListenerObject} listener
   * @param {boolean | AddEventListenerOptions} [options]
   */
  removeEventListener(e, t, r) {
    if (super.removeEventListener(e, t, r), this.$$c) {
      const n = this.$$l_u.get(t);
      n && (n(), this.$$l_u.delete(t));
    }
  }
  async connectedCallback() {
    if (this.$$cn = !0, !this.$$c) {
      let t = function(a) {
        return (i) => {
          const l = Gi("slot");
          a !== "default" && (l.name = a), _(i, l);
        };
      };
      var e = t;
      if (await Promise.resolve(), !this.$$cn || this.$$c)
        return;
      const r = {}, n = Fo(this);
      for (const a of this.$$s)
        a in n && (a === "default" && !this.$$d.children ? (this.$$d.children = t(a), r.default = !0) : r[a] = t(a));
      for (const a of this.attributes) {
        const i = this.$$g_p(a.name);
        i in this.$$d || (this.$$d[i] = Xr(i, a.value, this.$$p_d, "toProp"));
      }
      for (const a in this.$$p_d)
        !(a in this.$$d) && this[a] !== void 0 && (this.$$d[a] = this[a], delete this[a]);
      this.$$c = Ao({
        component: this.$$ctor,
        target: this.$$shadowRoot || this,
        props: {
          ...this.$$d,
          $$slots: r,
          $$host: this
        }
      }), this.$$me = wl(() => {
        la(() => {
          this.$$r = !0;
          for (const a of en(this.$$c)) {
            if (!this.$$p_d[a]?.reflect) continue;
            this.$$d[a] = this.$$c[a];
            const i = Xr(
              a,
              this.$$d[a],
              this.$$p_d,
              "toAttribute"
            );
            i == null ? this.removeAttribute(this.$$p_d[a].attribute || a) : this.setAttribute(this.$$p_d[a].attribute || a, i);
          }
          this.$$r = !1;
        });
      });
      for (const a in this.$$l)
        for (const i of this.$$l[a]) {
          const l = this.$$c.$on(a, i);
          this.$$l_u.set(i, l);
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
  attributeChangedCallback(e, t, r) {
    this.$$r || (e = this.$$g_p(e), this.$$d[e] = Xr(e, r, this.$$p_d, "toProp"), this.$$c?.$set({ [e]: this.$$d[e] }));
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
    return en(this.$$p_d).find(
      (t) => this.$$p_d[t].attribute === e || !this.$$p_d[t].attribute && t.toLowerCase() === e
    ) || e;
  }
});
function Xr(e, t, r, n) {
  const a = r[e]?.type;
  if (t = a === "Boolean" && typeof t != "boolean" ? t != null : t, !n || !r[e])
    return t;
  if (n === "toAttribute")
    switch (a) {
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
    switch (a) {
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
function Fo(e) {
  const t = {};
  return e.childNodes.forEach((r) => {
    t[
      /** @type {Element} node */
      r.slot || "default"
    ] = !0;
  }), t;
}
function as(e, t, r, n, a, i) {
  let l = class extends ns {
    constructor() {
      super(e, r, a), this.$$p_d = t;
    }
    static get observedAttributes() {
      return en(t).map(
        (o) => (t[o].attribute || o).toLowerCase()
      );
    }
  };
  return en(t).forEach((o) => {
    Lr(l.prototype, o, {
      get() {
        return this.$$c && o in this.$$c ? this.$$c[o] : this.$$d[o];
      },
      set(u) {
        u = Xr(o, u, t), this.$$d[o] = u;
        var f = this.$$c;
        if (f) {
          var d = Kt(f, o)?.get;
          d ? f[o] = u : f.$set({ [o]: u });
        }
      }
    });
  }), n.forEach((o) => {
    Lr(l.prototype, o, {
      get() {
        return this.$$c?.[o];
      }
    });
  }), i && (l = i(l)), e.element = /** @type {any} */
  l, l;
}
class ur extends Error {
  status;
  retryAfterMs;
  constructor(t, r, n) {
    super(r), this.status = t, this.retryAfterMs = n;
  }
}
const Oo = "nexos-unauthorized";
function Io(e, t = Date.now()) {
  if (!e) return;
  const r = e.trim();
  if (/^\d+$/.test(r)) return Number(r) * 1e3;
  const n = Date.parse(r);
  return Number.isNaN(n) ? void 0 : Math.max(0, n - t);
}
function $o(e) {
  return e ? e.charAt(0).toUpperCase() + e.slice(1) + (/[.!?]$/.test(e) ? "" : ".") : "";
}
const Mo = /^\/api\/v1\/plugins\/[a-z0-9][a-z0-9-]{0,31}$/;
async function kt(e, t, r) {
  if (!Mo.test(e) || !t.startsWith("/"))
    throw new ur(0, "Die Adresse der Schnittstelle ist ungültig.");
  let n;
  try {
    n = await fetch(e + t, { method: "GET", credentials: "same-origin", signal: r });
  } catch (i) {
    throw r?.aborted ? i : new ur(0, "Keine Verbindung zum Server.");
  }
  let a = null;
  try {
    a = await n.json();
  } catch {
  }
  if (!n.ok) {
    const i = n.status === 401 ? "Die Sitzung ist abgelaufen. Bitte neu anmelden." : n.status === 429 ? "Zu viele Anfragen. Die Werte werden gleich erneut geladen." : typeof a?.error == "string" && a.error ? a.error : `Fehler ${n.status}`, l = n.status === 429 ? Io(n.headers.get("Retry-After")) : void 0;
    throw new ur(n.status, $o(i), l);
  }
  return a;
}
const is = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
function nr(e) {
  if (e == null || !Number.isFinite(e) || e < 0) return "–";
  const t = ["B", "KiB", "MiB", "GiB", "TiB"];
  let r = e, n = 0;
  for (; r >= 1024 && n < t.length - 1; )
    r /= 1024, n++;
  return `${n === 0 ? String(Math.round(r)) : is.format(r)} ${t[n]}`;
}
function Pn(e) {
  return e == null || !Number.isFinite(e) ? "–" : `${is.format(e)} %`;
}
function Qr(e) {
  if (!e) return "–";
  const t = new Date(e);
  return Number.isNaN(t.getTime()) ? "–" : t.toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "short" });
}
function ss(e) {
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
function ls(e) {
  return e.publicPort ? `${e.ip ? e.ip + ":" : ""}${e.publicPort} → ${e.privatePort}/${e.type}` : `${e.privatePort}/${e.type}`;
}
const Po = "***";
function Lo(e) {
  const t = e.indexOf("="), r = t < 0 ? e : e.slice(0, t), n = t < 0 ? "" : e.slice(t + 1);
  return { name: r, value: n, secret: n === Po };
}
function ja(e) {
  return e == null || !Number.isFinite(e) ? 0 : Math.max(0, Math.min(100, e));
}
function Bo(e) {
  const t = e.split("@")[0].split("/").pop()?.split(":")[0] || "";
  return ["nginx", "httpd", "caddy", "traefik"].includes(t) ? "web" : ["redis", "postgres", "mysql", "mariadb", "mongo"].includes(t) ? "database" : ["jellyfin", "plex", "emby"].includes(t) ? "media" : "box";
}
function Vo(e, t, r) {
  const n = (e ?? []).filter((u) => u.type === "tcp" && u.publicPort && Number.isInteger(u.publicPort) && u.publicPort > 0 && u.publicPort <= 65535), a = /^(https?):([1-9][0-9]{0,4})$/.exec(t || "");
  if (t && !a) return;
  const i = a ? n.find((u) => u.publicPort === Number(a[2])) : [443, 80, 8443, 8080, 3e3, 8096].map((u) => n.find((f) => f.privatePort === u)).find(Boolean);
  if (!i) return;
  const l = a?.[1] ?? ([443, 8443].includes(i.privatePort) ? "https" : "http"), o = i.ip === "127.0.0.1" || i.ip === "::1";
  if (!(!o && !["0.0.0.0", "::", r].includes(i.ip || "")))
    return { local: o, url: l + "://" + (o ? "127.0.0.1" : r) + ":" + i.publicPort + "/" };
}
const Yo = () => ({
  setTimeout: (e, t) => globalThis.setTimeout(e, t),
  clearTimeout: (e) => globalThis.clearTimeout(e),
  isHidden: () => document.hidden,
  onVisibility: (e) => (document.addEventListener("visibilitychange", e), () => document.removeEventListener("visibilitychange", e))
});
function zo(e) {
  const t = e?.status;
  return typeof t == "number" ? t : 0;
}
function Uo(e) {
  const t = e?.retryAfterMs;
  return typeof t == "number" && Number.isFinite(t) && t >= 0 ? t : void 0;
}
function Ho(e) {
  const t = e.deps;
  let r = !1, n = !1, a, i = null;
  const l = () => {
    a !== void 0 && t.clearTimeout(a), a = void 0;
  }, o = (g) => {
    l(), !(r || t.isHidden()) && (a = t.setTimeout(() => {
      a = void 0, f();
    }, g));
  }, u = (g) => {
    r = !0, l(), c(), e.onstop(g);
  }, f = async () => {
    if (r || n || t.isHidden()) return;
    n = !0, i = new AbortController();
    const g = i, w = t.setTimeout(() => g.abort(), e.timeoutMs);
    let D = e.intervalMs;
    try {
      await e.request(g.signal);
    } catch (A) {
      if (r) return;
      const h = zo(A);
      if (h === 401 || h === 403) {
        e.onerror(A), u(h);
        return;
      }
      h === 429 && (D = Uo(A) ?? e.intervalMs), e.onerror(A);
    } finally {
      t.clearTimeout(w), n = !1, i === g && (i = null);
    }
    o(D);
  }, d = () => {
    r || (t.isHidden() ? l() : !n && a === void 0 && f());
  }, c = t.onVisibility(d);
  return f(), () => {
    r = !0, l(), i?.abort(), c();
  };
}
var Ln = /* @__PURE__ */ b('<p class="muted" role="status">Lädt …</p>'), Za = /* @__PURE__ */ b('<div class="alert" role="alert"><p> </p> <button class="btn" type="button">Erneut versuchen</button></div>'), Go = /* @__PURE__ */ b('<span class="badge warn">Ja, voller Zugriff auf den Server</span>'), qo = /* @__PURE__ */ b('<div class="meters"><div><div class="row"><span>Prozessor</span><strong> </strong></div> <div class="meter" role="img"><span></span></div></div> <div><div class="row"><span>Arbeitsspeicher</span><strong> </strong></div> <div class="meter" role="img"><span></span></div></div></div> <dl class="kv"><dt>Netzwerk empfangen</dt><dd> </dd> <dt>Netzwerk gesendet</dt><dd> </dd> <dt>Prozesse</dt><dd> </dd></dl> <p class="muted small">Wird alle 5 Sekunden aktualisiert.</p>', 1), Ko = /* @__PURE__ */ b('<p class="alert" role="alert"> </p>'), Wo = /* @__PURE__ */ b('<section class="panel"><h3>Auslastung</h3> <!></section>'), jo = /* @__PURE__ */ b('<p class="muted">Keine Ports veröffentlicht.</p>'), Zo = /* @__PURE__ */ b('<li class="mono"> </li>'), Ja = /* @__PURE__ */ b('<ul class="list"></ul>'), Jo = /* @__PURE__ */ b('<p class="muted">Mit keinem Netzwerk verbunden.</p>'), Xo = /* @__PURE__ */ b('<span class="mono muted"> </span>'), Qo = /* @__PURE__ */ b("<li> <!></li>"), eu = /* @__PURE__ */ b('<p class="muted">Keine Einhängungen.</p>'), tu = /* @__PURE__ */ b('<tr><td> </td><td class="mono"> </td><td class="mono"> </td><td> </td></tr>'), ru = /* @__PURE__ */ b('<div class="table-wrap"><table><thead><tr><th>Art</th><th>Quelle</th><th>Ziel im Container</th><th>Zugriff</th></tr></thead><tbody></tbody></table></div>'), nu = /* @__PURE__ */ b('<p class="muted">Keine Umgebungsvariablen gesetzt.</p>'), au = /* @__PURE__ */ b('<span class="badge muted">verborgen</span>'), iu = /* @__PURE__ */ b('<dt class="mono"> </dt> <dd class="mono"> <!></dd>', 1), su = /* @__PURE__ */ b('<dl class="kv"></dl> <p class="muted small">Werte, die der Server als geheim erkennt, werden durch *** ersetzt.</p>', 1), lu = /* @__PURE__ */ b('<section class="panel"><h2 class="detail-title"> <span> </span></h2> <dl class="kv"><dt>Image</dt><dd> </dd> <dt>Kennung</dt><dd class="mono"> </dd> <dt>Erstellt</dt><dd> </dd> <dt>Neustart-Richtlinie</dt><dd> </dd> <dt>Netzwerkmodus</dt><dd> </dd> <dt>Privilegiert</dt><dd><!></dd></dl></section> <!> <section class="panel"><h3>Ports</h3> <!></section> <section class="panel"><h3>Netzwerke</h3> <!></section> <section class="panel"><h3>Einhängungen</h3> <!></section> <section class="panel"><h3>Grenzen</h3> <dl class="kv"><dt>Arbeitsspeicher</dt><dd> </dd> <dt>Prozessorkerne</dt><dd> </dd> <dt>Prozesse</dt><dd> </dd></dl></section> <section class="panel"><h3>Umgebungsvariablen</h3> <!></section>', 1), ou = /* @__PURE__ */ b('<p class="muted small">Das Protokoll ist zu lang und wurde am Ende gekürzt.</p>'), uu = /* @__PURE__ */ b('<p class="muted">Das Protokoll ist leer.</p>'), fu = /* @__PURE__ */ b('<pre class="log" tabindex="0" aria-label="Protokoll des Containers"> </pre>'), du = /* @__PURE__ */ b("<!> <!>", 1), vu = /* @__PURE__ */ b('<div class="bar start"><button class="btn" type="button">← Zurück zur Liste</button> <button class="btn" type="button">Aktualisieren</button></div> <!> <!> <section class="panel"><div class="row"><h3>Protokoll</h3> <label class="tail">Letzte Zeilen <select><option>100</option><option>200</option><option>500</option><option>1000</option></select></label></div> <!></section>', 1);
function os(e, t) {
  aa(t, !0);
  let r = lr(t, "apiBase"), n = lr(t, "id"), a = lr(t, "onback"), i = lr(t, "onunauthorized", 7, () => {
  }), l = /* @__PURE__ */ Y(null), o = /* @__PURE__ */ Y("loading"), u = /* @__PURE__ */ Y(""), f = /* @__PURE__ */ Y(0), d = /* @__PURE__ */ Y(null), c = /* @__PURE__ */ Y(""), g = /* @__PURE__ */ Y(200), w = /* @__PURE__ */ Y(null), D = /* @__PURE__ */ Y("loading"), A = /* @__PURE__ */ Y(""), h = /* @__PURE__ */ Y(0), S = /* @__PURE__ */ Y(void 0);
  _r(() => {
    s(S)?.focus();
  });
  const N = (C, L) => (C instanceof ur && C.status === 401 && i()(), C instanceof ur ? C.message : L);
  _r(() => {
    const C = r(), L = n();
    s(f);
    const se = new AbortController();
    return T(o, "loading"), T(u, ""), kt(C, `/containers/${encodeURIComponent(L)}`, se.signal).then((ne) => {
      T(l, ne, !0), T(o, "ready");
    }).catch((ne) => {
      se.signal.aborted || (T(u, N(ne, "Der Container konnte nicht geladen werden."), !0), T(o, "error"));
    }), () => se.abort();
  }), _r(() => {
    const C = r(), L = n();
    if (!(s(l)?.state === "running")) {
      T(d, null), T(c, "");
      return;
    }
    return Ho({
      intervalMs: 5e3,
      timeoutMs: 4e3,
      deps: Yo(),
      request: async (ne) => {
        T(d, await kt(C, `/containers/${encodeURIComponent(L)}/stats`, ne), !0), T(c, "");
      },
      onerror: (ne) => {
        T(c, N(ne, "Die Auslastung konnte nicht geladen werden."), !0);
      },
      onstop: () => {
      }
    });
  }), _r(() => {
    const C = r(), L = n(), se = s(g);
    s(h);
    const ne = new AbortController();
    return T(D, "loading"), T(A, ""), kt(C, `/containers/${encodeURIComponent(L)}/logs?tail=${se}`, ne.signal).then((ae) => {
      T(w, ae, !0), T(D, "ready");
    }).catch((ae) => {
      ne.signal.aborted || (T(A, N(ae, "Das Protokoll konnte nicht geladen werden."), !0), T(D, "error"));
    }), () => ne.abort();
  });
  const O = /* @__PURE__ */ Ct(() => s(l) ? ss(s(l).state) : null), R = /* @__PURE__ */ Ct(() => (s(l)?.env ?? []).map(Lo)), we = (C, L) => !C || C <= 0 ? "unbegrenzt" : L(C);
  var Ge = {
    get apiBase() {
      return r();
    },
    set apiBase(C) {
      r(C), Yt();
    },
    get id() {
      return n();
    },
    set id(C) {
      n(C), Yt();
    },
    get onback() {
      return a();
    },
    set onback(C) {
      a(C), Yt();
    },
    get onunauthorized() {
      return i();
    },
    set onunauthorized(C = () => {
    }) {
      i(C), Yt();
    }
  }, Ce = vu(), re = Ie(Ce), qe = m(re);
  Do(qe, (C) => T(S, C), () => s(S));
  var Ke = v(qe, 2);
  p(re);
  var $e = v(re, 2);
  {
    var Rt = (C) => {
      var L = Ln();
      _(C, L);
    }, We = (C) => {
      var L = Za(), se = m(L), ne = x(se, !0), ae = v(se, 2);
      p(L), M(() => E(ne, s(u))), Ae("click", ae, () => Wt(f)), _(C, L);
    };
    V($e, (C) => {
      s(o) === "loading" && !s(l) ? C(Rt) : s(o) === "error" && C(We, 1);
    });
  }
  var yt = v($e, 2);
  {
    var tr = (C) => {
      var L = lu(), se = Ie(L), ne = m(se), ae = m(ne), xe = v(ae), je = x(xe, !0);
      p(ne);
      var it = v(ne, 2), he = v(m(it)), Ze = x(he, !0), H = v(he, 3), G = x(H, !0), Q = v(H, 3), pe = x(Q, !0), ge = v(Q, 3), ee = x(ge, !0), ie = v(ge, 3), Ve = x(ie, !0), Me = v(ie, 3), W = m(Me);
      {
        var q = (F) => {
          var P = Go();
          _(F, P);
        }, ve = (F) => {
          var P = Xi("Nein");
          _(F, P);
        };
        V(W, (F) => {
          s(l).privileged ? F(q) : F(ve, -1);
        });
      }
      p(Me), p(it), p(se);
      var Se = v(se, 2);
      {
        var Xe = (F) => {
          var P = Wo(), Re = v(m(P), 2);
          {
            var De = (j) => {
              var _e = qo(), ye = Ie(_e), Ue = m(ye), gt = m(Ue), Gt = v(m(gt)), Oe = x(Gt, !0);
              p(gt);
              var Be = v(gt, 2), Et = m(Be);
              let Wr;
              p(Be), p(Ue);
              var ba = v(Ue, 2), Tn = m(ba), us = v(m(Tn)), fs = x(us);
              p(Tn);
              var Rn = v(Tn, 2), ds = m(Rn);
              let wa;
              p(Rn), p(ba), p(ye);
              var xa = v(ye, 2), Ta = v(m(xa)), vs = x(Ta, !0), Ra = v(Ta, 3), cs = x(Ra, !0), _s = v(Ra, 3), hs = x(_s, !0);
              p(xa), mt(2), M(
                (ps, gs, Es, ms, bs, ws, xs, Ts, Rs) => {
                  E(Oe, ps), _t(Be, "aria-label", gs), Wr = Ga(Et, "", Wr, { width: Es }), E(fs, `${ms ?? ""}${bs ?? ""}`), _t(Rn, "aria-label", ws), wa = Ga(ds, "", wa, { width: xs }), E(vs, Ts), E(cs, Rs), E(hs, s(d).pids);
                },
                [
                  () => Pn(s(d).cpuPercent),
                  () => "Prozessor " + Pn(s(d).cpuPercent),
                  () => ja(s(d).cpuPercent) + "%",
                  () => nr(s(d).memoryBytes),
                  () => s(d).memoryLimitBytes > 0 ? " von " + nr(s(d).memoryLimitBytes) : "",
                  () => "Arbeitsspeicher " + Pn(s(d).memoryPercent),
                  () => ja(s(d).memoryPercent) + "%",
                  () => nr(s(d).networkRxBytes),
                  () => nr(s(d).networkTxBytes)
                ]
              ), _(j, _e);
            }, ue = (j) => {
              var _e = Ko(), ye = x(_e, !0);
              M(() => E(ye, s(c))), _(j, _e);
            }, B = (j) => {
              var _e = Ln();
              _(j, _e);
            };
            V(Re, (j) => {
              s(d) ? j(De) : s(c) ? j(ue, 1) : j(B, -1);
            });
          }
          p(P), _(F, P);
        };
        V(Se, (F) => {
          s(l).state === "running" && F(Xe);
        });
      }
      var Qe = v(Se, 2), et = v(m(Qe), 2);
      {
        var Ye = (F) => {
          var P = jo();
          _(F, P);
        }, vt = (F) => {
          var P = Ja();
          rt(P, 21, () => s(l).ports ?? [], Vt, (Re, De) => {
            var ue = Zo(), B = x(ue, !0);
            M((j) => E(B, j), [() => ls(s(De))]), _(Re, ue);
          }), p(P), _(F, P);
        };
        V(et, (F) => {
          (s(l).ports ?? []).length === 0 ? F(Ye) : F(vt, -1);
        });
      }
      p(Qe);
      var Pe = v(Qe, 2), st = v(m(Pe), 2);
      {
        var ke = (F) => {
          var P = Jo();
          _(F, P);
        }, Te = (F) => {
          var P = Ja();
          rt(P, 21, () => s(l).networks ?? [], Vt, (Re, De) => {
            var ue = Qo(), B = m(ue, !0), j = v(B);
            {
              var _e = (ye) => {
                var Ue = Xo(), gt = x(Ue);
                M(() => E(gt, `(${s(De).ip ?? ""})`)), _(ye, Ue);
              };
              V(j, (ye) => {
                s(De).ip && ye(_e);
              });
            }
            p(ue), M(() => E(B, s(De).name)), _(Re, ue);
          }), p(P), _(F, P);
        };
        V(st, (F) => {
          (s(l).networks ?? []).length === 0 ? F(ke) : F(Te, -1);
        });
      }
      p(Pe);
      var Ne = v(Pe, 2), ze = v(m(Ne), 2);
      {
        var Mt = (F) => {
          var P = eu();
          _(F, P);
        }, Pt = (F) => {
          var P = ru(), Re = m(P), De = v(m(Re));
          rt(De, 21, () => s(l).mounts ?? [], Vt, (ue, B) => {
            var j = tu(), _e = m(j), ye = x(_e, !0), Ue = v(_e), gt = x(Ue, !0), Gt = v(Ue), Oe = x(Gt, !0), Be = v(Gt), Et = x(Be, !0);
            p(j), M(() => {
              E(ye, s(B).type), E(gt, s(B).name || s(B).source), E(Oe, s(B).destination), E(Et, s(B).rw ? "Lesen und Schreiben" : "Nur lesen");
            }), _(ue, j);
          }), p(De), p(Re), p(P), _(F, P);
        };
        V(ze, (F) => {
          (s(l).mounts ?? []).length === 0 ? F(Mt) : F(Pt, -1);
        });
      }
      p(Ne);
      var oe = v(Ne, 2), Ee = v(m(oe), 2), k = v(m(Ee)), I = x(k, !0), Fe = v(k, 3), tt = x(Fe, !0), lt = v(Fe, 3), Lt = x(lt, !0);
      p(Ee), p(oe);
      var le = v(oe, 2), ce = v(m(le), 2);
      {
        var Le = (F) => {
          var P = nu();
          _(F, P);
        }, ot = (F) => {
          var P = su(), Re = Ie(P);
          rt(Re, 21, () => s(R), Vt, (De, ue) => {
            var B = iu(), j = Ie(B), _e = x(j, !0), ye = v(j, 2), Ue = m(ye, !0), gt = v(Ue);
            {
              var Gt = (Oe) => {
                var Be = au();
                _(Oe, Be);
              };
              V(gt, (Oe) => {
                s(ue).secret && Oe(Gt);
              });
            }
            p(ye), M(() => {
              E(_e, s(ue).name), E(Ue, s(ue).value);
            }), _(De, B);
          }), p(Re), mt(2), _(F, P);
        };
        V(ce, (F) => {
          s(R).length === 0 ? F(Le) : F(ot, -1);
        });
      }
      p(le), M(
        (F, P, Re, De) => {
          E(ae, `${s(l).name ?? ""} `), Fr(xe, 1, `badge ${s(O).tone ?? ""}`), E(je, s(O).label), E(Ze, s(l).image), E(G, s(l).id), E(pe, F), E(ee, s(l).restartPolicy || "keine"), E(Ve, s(l).networkMode || "–"), E(I, P), E(tt, Re), E(Lt, De);
        },
        [
          () => Qr(s(l).created),
          () => we(s(l).limits?.memoryBytes, nr),
          () => we(s(l).limits?.cpus, (F) => String(F).replace(".", ",")),
          () => we(s(l).limits?.pidsLimit, String)
        ]
      ), _(C, L);
    };
    V(yt, (C) => {
      s(l) && s(O) && C(tr);
    });
  }
  var dr = v(yt, 2), Tr = m(dr), Rr = v(m(Tr), 2), vr = v(m(Rr)), yr = m(vr);
  yr.value = yr.__value = 100;
  var Cr = v(yr);
  Cr.value = Cr.__value = 200;
  var kr = v(Cr);
  kr.value = kr.__value = 500;
  var $ = v(kr);
  $.value = $.__value = 1e3, p(vr), wo(vr), p(Rr), p(Tr);
  var K = v(Tr, 2);
  {
    var J = (C) => {
      var L = Ln();
      _(C, L);
    }, X = (C) => {
      var L = Za(), se = m(L), ne = x(se, !0), ae = v(se, 2);
      p(L), M(() => E(ne, s(A))), Ae("click", ae, () => Wt(h)), _(C, L);
    }, y = (C) => {
      var L = du(), se = Ie(L);
      {
        var ne = (he) => {
          var Ze = ou();
          _(he, Ze);
        };
        V(se, (he) => {
          s(w).truncated && he(ne);
        });
      }
      var ae = v(se, 2);
      {
        var xe = (he) => {
          var Ze = uu();
          _(he, Ze);
        }, je = /* @__PURE__ */ Ct(() => s(w).text.trim() === ""), it = (he) => {
          var Ze = fu(), H = x(Ze, !0);
          M(() => E(H, s(w).text)), _(he, Ze);
        };
        V(ae, (he) => {
          s(je) ? he(xe) : he(it, -1);
        });
      }
      _(C, L);
    };
    V(K, (C) => {
      s(D) === "loading" && !s(w) ? C(J) : s(D) === "error" ? C(X, 1) : s(w) && C(y, 2);
    });
  }
  return p(dr), Ae("click", qe, function(...C) {
    a()?.apply(this, C);
  }), Ae("click", Ke, () => {
    Wt(f), Wt(h);
  }), xo(vr, () => s(g), (C) => T(g, C)), _(e, Ce), ia(Ge);
}
Zi(["click"]);
as(os, { apiBase: {}, id: {}, onback: {}, onunauthorized: {} }, [], [], { mode: "open" });
var cu = /* @__PURE__ */ Ht('<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6M12 7v5l4 2"></path>'), _u = /* @__PURE__ */ Ht('<path d="M12 2 21 7v10l-9 5-9-5V7zM8.5 16V8l7 8V8"></path>'), hu = /* @__PURE__ */ Ht('<path d="M4 21 16 7M7 17l-1-6 7-8q7-3 7 4l-3 5h-4l1 2-4 3z"></path>'), pu = /* @__PURE__ */ Ht('<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"></path>'), gu = /* @__PURE__ */ Ht('<path d="M9 14c-3 3-6 0-7-7C1 1 7 2 12 4 17 2 23 1 22 7c-1 6-3 10-7 7M9 9v9c0 5 7 5 7-1h-3V9M6 9h1m10 0h1"></path>'), Eu = /* @__PURE__ */ Ht('<circle cx="12" cy="12" r="10"></circle><ellipse cx="12" cy="12" rx="4" ry="10"></ellipse><path d="M2 12h20"></path>', 1), mu = /* @__PURE__ */ Ht('<ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M3 5v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0"></path>', 1), bu = /* @__PURE__ */ Ht('<circle cx="12" cy="12" r="10"></circle><path d="M10 7v10l7-5z"></path>', 1), wu = /* @__PURE__ */ Ht('<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"></path>'), xu = /* @__PURE__ */ b('<div class="small mono"> </div>'), Tu = /* @__PURE__ */ b('<p class="small mono"> </p> <p class="small muted"> </p> <!>', 1), Ru = /* @__PURE__ */ b('<span class="mono muted"> </span>'), yu = /* @__PURE__ */ b('<span class="muted">Keine Ports</span>'), Cu = /* @__PURE__ */ b('<span class="badge">WebUI · nur auf dem Server</span>'), ku = /* @__PURE__ */ b('<a class="btn launch" target="_blank" rel="noopener noreferrer">WebUI öffnen ↗</a>'), Nu = /* @__PURE__ */ b('<div class="controls"><!> <!></div>'), Du = /* @__PURE__ */ b('<button class="btn">Wiederherstellen</button> <button class="btn danger">Sicherung entfernen</button>', 1), Au = /* @__PURE__ */ b('<button class="btn">Starten</button>'), Su = /* @__PURE__ */ b('<button class="btn">Stoppen</button> <button class="btn">Neu starten</button>', 1), Fu = /* @__PURE__ */ b('<button class="btn danger">Entfernen</button>'), Ou = /* @__PURE__ */ b('<!> <button class="btn">Bearbeiten</button> <!>', 1), Iu = /* @__PURE__ */ b('<span class="muted">In diesem Status sind keine Aktionen verfügbar.</span>'), $u = /* @__PURE__ */ b('<div class="controls"><!></div>'), Mu = /* @__PURE__ */ b('<p class="small muted">Extern verwaltet · nur Anzeige</p>'), Pu = /* @__PURE__ */ b('<p>Der Container und seine interne Schreibschicht werden endgültig entfernt. Images, Volumes und Host-Ordner bleiben erhalten.</p> <label>Zum Bestätigen den Namen eingeben<input autocomplete="off"/></label>', 1), Lu = /* @__PURE__ */ b('<label>Freier Containername<input maxlength="63"/></label>'), Bn = /* @__PURE__ */ b("<p> </p>"), Bu = /* @__PURE__ */ b("<!> <!> <p>Sichere gemeinsam genutzte App-Daten vor dem Wechsel.</p>", 1), Vu = /* @__PURE__ */ b('<div class="confirm"><strong> </strong> <!> <div class="controls"><button class="btn">Abbrechen</button> <button> </button></div></div>'), Yu = /* @__PURE__ */ b('<section class="panel app-row"><div class="row"><div class="identity"><span class="symbol" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><!></svg></span> <div><button class="link" type="button"> </button> <div class="mono muted"> </div></div></div> <div><span> </span> <span class="muted"> </span></div></div> <!> <!> <!></section>'), zu = /* @__PURE__ */ b('<p class="muted"> </p>'), Uu = /* @__PURE__ */ b('<p class="muted" role="status">Status wird geladen …</p>'), Xa = /* @__PURE__ */ b('<p class="alert" role="alert"> </p>'), Hu = /* @__PURE__ */ b('<dl class="kv"><dt>Dienst</dt> <dd role="status"><span> </span></dd> <dt>Engine-Version</dt><dd> </dd> <dt>Docker-Socket</dt><dd class="mono"> </dd> <dt>Plugin-Version</dt><dd> </dd></dl>'), Gu = /* @__PURE__ */ b('<section class="panel" aria-label="Docker-Status"><div class="bar"><h2>Docker-Engine</h2> <button class="btn" type="button"> </button></div> <!></section>'), qu = /* @__PURE__ */ b('<button type="button"> </button>'), Ku = /* @__PURE__ */ b('<p class="muted" role="status">Lädt …</p>'), Wu = /* @__PURE__ */ b('<div class="alert" role="alert"><p> </p> <button class="btn" type="button">Erneut versuchen</button></div>'), ju = /* @__PURE__ */ b('<section class="cards" aria-label="Zusammenfassung"><div class="card"><span class="num"> </span><span>laufen</span></div> <div class="card"><span class="num"> </span><span>pausiert</span></div> <div class="card"><span class="num"> </span><span>beendet</span></div> <div class="card"><span class="num"> </span><span>Images</span></div></section> <section class="panel"><h2>Docker auf diesem Server</h2> <dl class="kv"><dt>Name</dt><dd> </dd> <dt>Version</dt><dd> </dd> <dt>Speichertreiber</dt><dd> </dd> <dt>Datenverzeichnis</dt><dd class="mono"> </dd> <dt>Container gesamt</dt><dd> </dd></dl></section> <section class="panel"><h2>Container</h2> <p class="muted"> </p> <button class="btn" type="button">Alle Container anzeigen</button></section>', 1), Zu = /* @__PURE__ */ b('<p class="badge ok" role="status"> </p>'), Ju = /* @__PURE__ */ b('<section class="panel"><h2>Frühere Containerstände</h2> <p class="muted">Die Sicherung enthält den alten Container. Eingebundene Ordner und Volumes werden gemeinsam genutzt. Änderungen an diesen Daten lassen sich hier nicht rückgängig machen.</p></section>'), Xu = /* @__PURE__ */ b("<!> <!> <!> <!>", 1), Qu = /* @__PURE__ */ b('<p class="muted">Keine Images vorhanden.</p>'), Qa = /* @__PURE__ */ b("<div> </div>"), ef = /* @__PURE__ */ b('<span class="muted">ohne Bezeichnung</span>'), tf = /* @__PURE__ */ b('<span class="badge ok">In Benutzung</span>'), rf = /* @__PURE__ */ b('<span class="badge muted">Ungenutzt</span>'), nf = /* @__PURE__ */ b('<tr><td><!><div class="mono muted"> </div></td><td> </td><td> </td><td><!></td></tr>'), af = /* @__PURE__ */ b('<div class="table-wrap"><table><thead><tr><th>Bezeichnung</th><th>Größe</th><th>Erstellt</th><th>Verwendung</th></tr></thead><tbody></tbody></table></div>'), Vn = /* @__PURE__ */ b('<section class="panel"><!></section>'), sf = /* @__PURE__ */ b('<p class="muted">Keine Netzwerke vorhanden.</p>'), lf = /* @__PURE__ */ b('<span class="muted"> </span>'), of = /* @__PURE__ */ b("<div> <!></div>"), uf = /* @__PURE__ */ b('<span class="muted">keine</span>'), ff = /* @__PURE__ */ b('<tr><td> <div class="mono muted"> </div></td><td> </td><td class="mono"></td><td></td></tr>'), df = /* @__PURE__ */ b('<div class="table-wrap"><table><thead><tr><th>Name</th><th>Treiber</th><th>Adressbereich</th><th>Container</th></tr></thead><tbody></tbody></table></div>'), vf = /* @__PURE__ */ b('<p class="muted">Keine Volumes vorhanden.</p>'), cf = /* @__PURE__ */ b('<tr><td class="mono"> </td><td> </td><td class="mono"> </td><td> </td><td> </td></tr>'), _f = /* @__PURE__ */ b('<div class="table-wrap"><table><thead><tr><th>Name</th><th>Treiber</th><th>Pfad auf dem Server</th><th>Größe</th><th>Erstellt</th></tr></thead><tbody></tbody></table></div>'), hf = /* @__PURE__ */ b('<div class="bar"><div class="tabs" role="group" aria-label="Bereiche von Docker"></div> <button class="btn" type="button"> </button></div> <div class="content"><!></div>', 1);
function pf(e, t) {
  aa(t, !0);
  const r = ($) => {
    var K = Fn(), J = Ie(K);
    rt(
      J,
      17,
      () => s(h).filter((X) => !!X.backup == (s(u) === "backups")),
      (X) => X.idFull || X.id,
      (X, y) => {
        const C = /* @__PURE__ */ Ct(() => ss(s(y).state)), L = /* @__PURE__ */ Ct(() => s(y).state === "exited" || s(y).state === "created"), se = /* @__PURE__ */ Ct(() => s(y).state === "running" && !s(y).backup ? Vo(s(y).ports, s(y).webUI, location.hostname) : void 0), ne = /* @__PURE__ */ Ct(() => Bo(s(y).image)), ae = /* @__PURE__ */ Ct(() => s(y).image.split("@")[0].split("/").pop()?.split(":")[0]);
        var xe = Yu(), je = m(xe), it = m(je), he = m(it), Ze = m(he), H = m(Ze);
        {
          var G = (k) => {
            var I = cu();
            _(k, I);
          }, Q = (k) => {
            var I = _u();
            _(k, I);
          }, pe = (k) => {
            var I = hu();
            _(k, I);
          }, ge = (k) => {
            var I = pu();
            _(k, I);
          }, ee = (k) => {
            var I = gu();
            _(k, I);
          }, ie = (k) => {
            var I = Eu();
            mt(2), _(k, I);
          }, Ve = (k) => {
            var I = mu();
            mt(), _(k, I);
          }, Me = (k) => {
            var I = bu();
            mt(), _(k, I);
          }, W = (k) => {
            var I = wu();
            _(k, I);
          };
          V(H, (k) => {
            s(y).backup ? k(G) : s(ae) === "nginx" ? k(Q, 1) : s(ae) === "httpd" ? k(pe, 2) : s(ae) === "redis" ? k(ge, 3) : s(ae) === "postgres" ? k(ee, 4) : s(ne) === "web" ? k(ie, 5) : s(ne) === "database" ? k(Ve, 6) : s(ne) === "media" ? k(Me, 7) : k(W, -1);
          });
        }
        p(Ze), p(he);
        var q = v(he, 2), ve = m(q), Se = x(ve, !0), Xe = v(ve, 2), Qe = x(Xe);
        p(q), p(it);
        var et = v(it, 2), Ye = m(et), vt = x(Ye, !0), Pe = v(Ye, 2), st = x(Pe, !0);
        p(et), p(je);
        var ke = v(je, 2);
        {
          var Te = (k) => {
            var I = Tu(), Fe = Ie(I), tt = x(Fe), lt = v(Fe, 2), Lt = x(lt, !0), le = v(lt, 2);
            rt(le, 17, () => s(y).mounts ?? [], Vt, (ce, Le) => {
              var ot = xu(), F = x(ot);
              M(() => E(F, `${(s(Le).name || s(Le).source) ?? ""} → ${s(Le).destination ?? ""}`)), _(ce, ot);
            }), M(
              (ce) => {
                E(tt, `${s(y).name ?? ""} · Container erstellt ${ce ?? ""}`), E(Lt, s(y).original ? "Ursprüngliche Neustartregel · " + s(y).originalPolicy : "Ältere Sicherung ohne ursprünglichen Namen und Neustartregel.");
              },
              [() => Qr(s(y).created)]
            ), _(k, I);
          }, Ne = (k) => {
            var I = Nu(), Fe = m(I);
            rt(
              Fe,
              17,
              () => s(y).ports ?? [],
              Vt,
              (le, ce) => {
                var Le = Ru(), ot = x(Le, !0);
                M((F) => E(ot, F), [() => ls(s(ce))]), _(le, Le);
              },
              (le) => {
                var ce = yu();
                _(le, ce);
              }
            );
            var tt = v(Fe, 2);
            {
              var lt = (le) => {
                var ce = Cu();
                M(() => _t(ce, "title", s(se).url)), _(le, ce);
              }, Lt = (le) => {
                var ce = ku();
                M(() => _t(ce, "href", s(se).url)), _(le, ce);
              };
              V(tt, (le) => {
                s(se)?.local ? le(lt) : s(se) && le(Lt, 1);
              });
            }
            p(I), _(k, I);
          };
          V(ke, (k) => {
            s(y).backup ? k(Te) : k(Ne, -1);
          });
        }
        var ze = v(ke, 2);
        {
          var Mt = (k) => {
            var I = $u(), Fe = m(I);
            {
              var tt = (le) => {
                var ce = Du(), Le = Ie(ce), ot = v(Le, 2);
                M(() => {
                  Le.disabled = s(R), ot.disabled = s(R);
                }), Ae("click", Le, () => re(s(y), "restore")), Ae("click", ot, () => re(s(y), "discard")), _(le, ce);
              }, lt = (le) => {
                var ce = Ou(), Le = Ie(ce);
                {
                  var ot = (ue) => {
                    var B = Au();
                    M(() => B.disabled = s(R)), Ae("click", B, () => qe(s(y), "start")), _(ue, B);
                  }, F = (ue) => {
                    var B = Su(), j = Ie(B), _e = v(j, 2);
                    M(() => {
                      j.disabled = s(R), _e.disabled = s(R);
                    }), Ae("click", j, () => re(s(y), "stop")), Ae("click", _e, () => re(s(y), "restart")), _(ue, B);
                  };
                  V(Le, (ue) => {
                    s(L) ? ue(ot) : ue(F, -1);
                  });
                }
                var P = v(Le, 2), Re = v(P, 2);
                {
                  var De = (ue) => {
                    var B = Fu();
                    M(() => B.disabled = s(R)), Ae("click", B, () => re(s(y), "remove")), _(ue, B);
                  };
                  V(Re, (ue) => {
                    s(L) && ue(De);
                  });
                }
                M(() => P.disabled = s(R)), Ae("click", P, () => qe(s(y), "edit")), _(le, ce);
              }, Lt = (le) => {
                var ce = Iu();
                _(le, ce);
              };
              V(Fe, (le) => {
                s(y).backup && s(L) ? le(tt) : !s(y).backup && (s(L) || s(y).state === "running") ? le(lt, 1) : le(Lt, -1);
              });
            }
            p(I), _(k, I);
          }, Pt = (k) => {
            var I = Mu();
            _(k, I);
          };
          V(ze, (k) => {
            n() && s(y).managed && s(y).idFull ? k(Mt) : n() && k(Pt, 1);
          });
        }
        var oe = v(ze, 2);
        {
          var Ee = (k) => {
            const I = /* @__PURE__ */ Ct(() => s(S).action), Fe = /* @__PURE__ */ Ct(() => s(I) === "remove" || s(I) === "discard");
            var tt = Vu(), lt = m(tt), Lt = x(lt), le = v(lt, 2);
            {
              var ce = (B) => {
                var j = Pu(), _e = v(Ie(j), 2), ye = v(m(_e));
                qa(ye), p(_e), M(() => ye.disabled = s(R)), Wa(ye, () => s(N), (Ue) => T(N, Ue)), _(B, j);
              }, Le = (B) => {
                var j = Bu(), _e = Ie(j);
                {
                  var ye = (Oe) => {
                    var Be = Lu(), Et = v(m(Be));
                    qa(Et), p(Be), M(() => Et.disabled = s(R)), Wa(Et, () => s(O), (Wr) => T(O, Wr)), _(Oe, Be);
                  };
                  V(_e, (Oe) => {
                    s(y).original || Oe(ye);
                  });
                }
                var Ue = v(_e, 2);
                {
                  var gt = (Oe) => {
                    var Be = Bn(), Et = x(Be);
                    M(() => E(Et, `Der aktuelle Container „${s(O) ?? ""}“ wird selbst zur Sicherung. ${s(S).current.state === "running" ? "Kurze Unterbrechung beim Wechsel. Der alte Stand wird gestartet." : "Der wiederhergestellte Container bleibt gestoppt."}`)), _(Oe, Be);
                  }, Gt = (Oe) => {
                    var Be = Bn(), Et = x(Be);
                    M(() => E(Et, `Der Container wird unter „${s(O) ?? ""}“ ohne sofortigen Start wiederhergestellt.`)), _(Oe, Be);
                  };
                  V(Ue, (Oe) => {
                    s(S).current ? Oe(gt) : Oe(Gt, -1);
                  });
                }
                mt(2), _(B, j);
              }, ot = (B) => {
                var j = Bn(), _e = x(j);
                M(() => E(_e, `Die Anwendung wird ${s(I) === "restart" ? "kurz unterbrochen und neu gestartet" : "bis zum nächsten Start angehalten"}.`)), _(B, j);
              };
              V(le, (B) => {
                s(Fe) ? B(ce) : s(I) === "restore" ? B(Le, 1) : B(ot, -1);
              });
            }
            var F = v(le, 2), P = m(F), Re = v(P, 2);
            let De;
            var ue = x(Re, !0);
            p(F), p(tt), M(
              (B) => {
                E(Lt, `${Ce[s(I)] ?? ""} · ${s(y).name ?? ""}`), P.disabled = s(R), De = Fr(Re, 1, "btn", null, De, { danger: s(Fe) }), Re.disabled = B, E(ue, s(R) ? "Bitte warten …" : Ce[s(I)] + " bestätigen");
              },
              [
                () => s(R) || s(Fe) && s(N) !== s(y).name || s(I) === "restore" && !s(O).trim()
              ]
            ), Ae("click", P, () => T(S, void 0)), Ae("click", Re, () => qe(s(y), s(I))), _(k, tt);
          };
          V(oe, (k) => {
            s(S)?.id === s(y).idFull && k(Ee);
          });
        }
        p(xe), M(
          (k, I) => {
            _t(xe, "aria-label", s(y).name), ve.disabled = s(R), _t(ve, "data-id", s(y).idFull || s(y).id), E(Se, s(y).original || s(y).name), _t(Xe, "title", s(y).image), E(Qe, `${k ?? ""}${I ?? ""}`), Fr(Ye, 1, `badge ${s(C).tone ?? ""}`), E(vt, s(C).label), E(st, s(y).status);
          },
          [
            () => s(y).image.split("@")[0],
            () => s(y).image.includes("@") ? " · " + s(y).image.split("@")[1].slice(7, 19) : ""
          ]
        ), Ae("click", ve, () => tr(s(y))), _(X, xe);
      },
      (X) => {
        var y = zu(), C = x(y, !0);
        M(() => E(C, s(u) === "backups" ? "Noch keine Sicherungen vorhanden." : "Keine Container vorhanden.")), _(X, y);
      }
    ), _($, K);
  };
  let n = lr(t, "containerAction"), a = lr(t, "apiBase", 7, "/api/v1/plugins/docker"), i = lr(t, "view", 7, "operation"), l = /* @__PURE__ */ Y(null);
  const o = [
    { id: "overview", label: "Übersicht" },
    { id: "containers", label: "Container" },
    { id: "backups", label: "Sicherungen" },
    { id: "images", label: "Images" },
    { id: "networks", label: "Netzwerke" },
    { id: "volumes", label: "Volumes" }
  ];
  let u = /* @__PURE__ */ Y("overview"), f = /* @__PURE__ */ Y(null), d = /* @__PURE__ */ Y("loading"), c = /* @__PURE__ */ Y(""), g = /* @__PURE__ */ Y(0), w = /* @__PURE__ */ Y(!1);
  const D = /* @__PURE__ */ new Set();
  let A = /* @__PURE__ */ Y(null), h = /* @__PURE__ */ Y(Nt([])), S = /* @__PURE__ */ Y(void 0), N = /* @__PURE__ */ Y(""), O = /* @__PURE__ */ Y(""), R = /* @__PURE__ */ Y(!1), we = /* @__PURE__ */ Y(""), Ge = /* @__PURE__ */ Y("");
  const Ce = {
    stop: "Stoppen",
    restart: "Neu starten",
    remove: "Entfernen",
    discard: "Sicherung entfernen",
    restore: "Wiederherstellen"
  };
  function re($, K) {
    T(we, T(Ge, T(N, ""), !0), !0), T(O, $.original || "recovered-" + $.idFull.slice(0, 12), !0), T(
      S,
      {
        id: $.idFull,
        action: K,
        current: s(h).find((J) => J.name === $.original)
      },
      !0
    );
  }
  async function qe($, K) {
    if (!n() || s(R)) return;
    T(we, T(Ge, ""), !0), T(R, !0);
    const J = { id: $.idFull, name: $.name, state: $.state, action: K };
    K !== "start" && K !== "edit" && (J.confirm = K === "remove" || K === "discard" ? s(N) : $.name), K === "restore" && (J.target = s(O), s(S)?.current && (J.current = s(S).current.idFull, J.currentState = s(S).current.state));
    try {
      await n()(J), T(S, void 0), K !== "edit" && (T(
        Ge,
        K === "restore" ? "Wiederhergestellt als " + s(O) + "." : $.name + " · Aktion ausgeführt.",
        !0
      ), Wt(g));
    } catch (X) {
      T(we, X instanceof Error ? X.message : "Aktion fehlgeschlagen.", !0);
    } finally {
      T(R, !1);
    }
  }
  let Ke = /* @__PURE__ */ Y(Nt([])), $e = /* @__PURE__ */ Y(Nt([])), Rt = /* @__PURE__ */ Y(Nt([]));
  _r(() => {
    const $ = i() === "settings" ? "settings" : s(u), K = a();
    s(g);
    const J = new AbortController();
    return D.has($) ? T(w, !0) : T(d, "loading"), T(c, ""), (async () => {
      try {
        if ($ === "settings")
          T(l, await kt(K, "/status", J.signal), !0);
        else if ($ === "overview") {
          const [X, y] = await Promise.all([
            kt(K, "/info", J.signal),
            kt(K, "/containers", J.signal)
          ]);
          T(A, X, !0), T(h, y ?? [], !0);
        } else $ === "containers" || $ === "backups" ? T(h, await kt(K, "/containers", J.signal) ?? [], !0) : $ === "images" ? T(Ke, await kt(K, "/images", J.signal) ?? [], !0) : $ === "networks" ? T($e, await kt(K, "/networks", J.signal) ?? [], !0) : T(Rt, await kt(K, "/volumes", J.signal) ?? [], !0);
        D.add($), T(d, "ready"), T(w, !1);
      } catch (X) {
        if (J.signal.aborted) return;
        T(w, !1), X instanceof ur && X.status === 401 && We(), T(c, X instanceof ur ? X.message : "Die Daten konnten nicht geladen werden.", !0), T(d, "error");
      }
    })(), () => J.abort();
  });
  function We() {
    t.$$host.dispatchEvent(new CustomEvent(Oo, { bubbles: !0, composed: !0 }));
  }
  let yt = /* @__PURE__ */ Y(null);
  function tr($) {
    T(f, $.idFull || $.id, !0), T(yt, s(f), !0);
  }
  function dr() {
    T(f, null);
  }
  _r(() => {
    if (s(f) !== null || s(yt) === null || s(d) !== "ready") return;
    const $ = s(yt), K = t.$$host.shadowRoot, J = Array.from(K?.querySelectorAll("button[data-id]") ?? []).find((X) => X.dataset.id === $);
    J && (J.focus(), T(yt, null));
  });
  var Tr = {
    get containerAction() {
      return n();
    },
    set containerAction($) {
      n($), Yt();
    },
    get apiBase() {
      return a();
    },
    set apiBase($ = "/api/v1/plugins/docker") {
      a($), Yt();
    },
    get view() {
      return i();
    },
    set view($ = "operation") {
      i($), Yt();
    }
  }, Rr = Fn(), vr = Ie(Rr);
  {
    var yr = ($) => {
      var K = Gu(), J = m(K), X = v(m(J), 2), y = x(X, !0);
      p(J);
      var C = v(J, 2);
      {
        var L = (ae) => {
          var xe = Uu();
          _(ae, xe);
        }, se = (ae) => {
          var xe = Xa(), je = x(xe, !0);
          M(() => E(je, s(c))), _(ae, xe);
        }, ne = (ae) => {
          var xe = Hu(), je = v(m(xe), 2), it = m(je);
          let he;
          var Ze = x(it, !0);
          p(je);
          var H = v(je, 3), G = x(H, !0), Q = v(H, 3), pe = x(Q, !0), ge = v(Q, 3), ee = x(ge, !0);
          p(xe), M(() => {
            he = Fr(it, 1, "badge", null, he, { ok: s(l).reachable, warn: !s(l).reachable }), E(Ze, s(l).reachable ? "Erreichbar" : "Nicht erreichbar"), E(G, s(l).engineVersion || "Unbekannt"), E(pe, s(l).socket), E(ee, s(l).pluginVersion || "Unbekannt");
          }), _(ae, xe);
        };
        V(C, (ae) => {
          s(d) === "loading" ? ae(L) : s(d) === "error" ? ae(se, 1) : s(l) && ae(ne, 2);
        });
      }
      p(K), M(() => {
        _t(K, "aria-busy", s(w)), X.disabled = s(w) || s(d) === "loading", E(y, s(w) ? "Aktualisiert …" : s(d) === "error" ? "Erneut versuchen" : "Aktualisieren");
      }), Ae("click", X, () => Wt(g)), _($, K);
    }, Cr = ($) => {
      os($, {
        get apiBase() {
          return a();
        },
        get id() {
          return s(f);
        },
        onback: dr,
        onunauthorized: We
      });
    }, kr = ($) => {
      var K = hf(), J = Ie(K), X = m(J);
      rt(X, 21, () => o, (H) => H.id, (H, G) => {
        var Q = qu();
        let pe;
        var ge = x(Q, !0);
        M(() => {
          pe = Fr(Q, 1, "tab", null, pe, { active: s(u) === s(G).id }), _t(Q, "aria-pressed", s(u) === s(G).id), Q.disabled = s(R), E(ge, s(G).label);
        }), Ae("click", Q, () => {
          T(S, void 0), T(Ge, T(we, ""), !0), T(u, s(G).id, !0);
        }), _(H, Q);
      }), p(X);
      var y = v(X, 2), C = x(y, !0);
      p(J);
      var L = v(J, 2), se = m(L);
      {
        var ne = (H) => {
          var G = Ku();
          _(H, G);
        }, ae = (H) => {
          var G = Wu(), Q = m(G), pe = x(Q, !0), ge = v(Q, 2);
          p(G), M(() => E(pe, s(c))), Ae("click", ge, () => Wt(g)), _(H, G);
        }, xe = (H) => {
          var G = ju(), Q = Ie(G), pe = m(Q), ge = m(pe), ee = x(ge, !0);
          mt(), p(pe);
          var ie = v(pe, 2), Ve = m(ie), Me = x(Ve, !0);
          mt(), p(ie);
          var W = v(ie, 2), q = m(W), ve = x(q, !0);
          mt(), p(W);
          var Se = v(W, 2), Xe = m(Se), Qe = x(Xe, !0);
          mt(), p(Se), p(Q);
          var et = v(Q, 2), Ye = v(m(et), 2), vt = v(m(Ye)), Pe = x(vt, !0), st = v(vt, 3), ke = x(st, !0), Te = v(st, 3), Ne = x(Te, !0), ze = v(Te, 3), Mt = x(ze, !0), Pt = v(ze, 3), oe = x(Pt, !0);
          p(Ye), p(et);
          var Ee = v(et, 2), k = v(m(Ee), 2), I = x(k), Fe = v(k, 2);
          p(Ee), M(() => {
            E(ee, s(A).containers.running), E(Me, s(A).containers.paused), E(ve, s(A).containers.stopped), E(Qe, s(A).images), E(Pe, s(A).name), E(ke, s(A).version), E(Ne, s(A).storageDriver), E(Mt, s(A).rootDir), E(oe, s(A).containers.total), E(I, `${s(A).containers.total ?? ""} Container, davon ${s(A).containers.running ?? ""} laufend.`);
          }), Ae("click", Fe, () => T(u, "containers")), _(H, G);
        }, je = (H) => {
          var G = Xu(), Q = Ie(G);
          {
            var pe = (W) => {
              var q = Xa(), ve = x(q, !0);
              M(() => E(ve, s(we))), _(W, q);
            };
            V(Q, (W) => {
              s(we) && W(pe);
            });
          }
          var ge = v(Q, 2);
          {
            var ee = (W) => {
              var q = Zu(), ve = x(q, !0);
              M(() => E(ve, s(Ge))), _(W, q);
            };
            V(ge, (W) => {
              s(Ge) && W(ee);
            });
          }
          var ie = v(ge, 2);
          {
            var Ve = (W) => {
              var q = Ju();
              _(W, q);
            };
            V(ie, (W) => {
              s(u) === "backups" && W(Ve);
            });
          }
          var Me = v(ie, 2);
          r(Me), _(H, G);
        }, it = (H) => {
          var G = Vn(), Q = m(G);
          {
            var pe = (ee) => {
              var ie = Qu();
              _(ee, ie);
            }, ge = (ee) => {
              var ie = af(), Ve = m(ie), Me = v(m(Ve));
              rt(Me, 21, () => s(Ke), (W) => W.idFull || W.id, (W, q) => {
                var ve = nf(), Se = m(ve), Xe = m(Se);
                {
                  var Qe = (oe) => {
                    var Ee = Fn(), k = Ie(Ee);
                    rt(k, 17, () => s(q).tags ?? [], Vt, (I, Fe) => {
                      var tt = Qa(), lt = x(tt, !0);
                      M(() => E(lt, s(Fe))), _(I, tt);
                    }), _(oe, Ee);
                  }, et = (oe) => {
                    var Ee = ef();
                    _(oe, Ee);
                  };
                  V(Xe, (oe) => {
                    (s(q).tags ?? []).length > 0 ? oe(Qe) : oe(et, -1);
                  });
                }
                var Ye = v(Xe), vt = x(Ye, !0);
                p(Se);
                var Pe = v(Se), st = x(Pe, !0), ke = v(Pe), Te = x(ke, !0), Ne = v(ke), ze = m(Ne);
                {
                  var Mt = (oe) => {
                    var Ee = tf();
                    _(oe, Ee);
                  }, Pt = (oe) => {
                    var Ee = rf();
                    _(oe, Ee);
                  };
                  V(ze, (oe) => {
                    s(q).inUse ? oe(Mt) : oe(Pt, -1);
                  });
                }
                p(Ne), p(ve), M(
                  (oe, Ee) => {
                    E(vt, s(q).id), E(st, oe), E(Te, Ee);
                  },
                  [
                    () => nr(s(q).sizeBytes),
                    () => Qr(s(q).created)
                  ]
                ), _(W, ve);
              }), p(Me), p(Ve), p(ie), _(ee, ie);
            };
            V(Q, (ee) => {
              s(Ke).length === 0 ? ee(pe) : ee(ge, -1);
            });
          }
          p(G), _(H, G);
        }, he = (H) => {
          var G = Vn(), Q = m(G);
          {
            var pe = (ee) => {
              var ie = sf();
              _(ee, ie);
            }, ge = (ee) => {
              var ie = df(), Ve = m(ie), Me = v(m(Ve));
              rt(Me, 21, () => s($e), (W) => W.idFull || W.id, (W, q) => {
                var ve = ff(), Se = m(ve), Xe = m(Se, !0), Qe = v(Xe), et = x(Qe, !0);
                p(Se);
                var Ye = v(Se), vt = x(Ye, !0), Pe = v(Ye);
                rt(
                  Pe,
                  21,
                  () => s(q).subnets ?? [],
                  Vt,
                  (ke, Te) => {
                    var Ne = of(), ze = m(Ne, !0), Mt = v(ze);
                    {
                      var Pt = (oe) => {
                        var Ee = lf(), k = x(Ee);
                        M(() => E(k, `(Gateway ${s(Te).gateway ?? ""})`)), _(oe, Ee);
                      };
                      V(Mt, (oe) => {
                        s(Te).gateway && oe(Pt);
                      });
                    }
                    p(Ne), M(() => E(ze, s(Te).subnet)), _(ke, Ne);
                  },
                  (ke) => {
                    mt();
                    var Te = Xi("–");
                    _(ke, Te);
                  }
                ), p(Pe);
                var st = v(Pe);
                rt(
                  st,
                  21,
                  () => s(q).containers ?? [],
                  Vt,
                  (ke, Te) => {
                    var Ne = Qa(), ze = x(Ne, !0);
                    M(() => E(ze, s(Te).name)), _(ke, Ne);
                  },
                  (ke) => {
                    var Te = uf();
                    _(ke, Te);
                  }
                ), p(st), p(ve), M(() => {
                  E(Xe, s(q).name), E(et, s(q).id), E(vt, s(q).driver);
                }), _(W, ve);
              }), p(Me), p(Ve), p(ie), _(ee, ie);
            };
            V(Q, (ee) => {
              s($e).length === 0 ? ee(pe) : ee(ge, -1);
            });
          }
          p(G), _(H, G);
        }, Ze = (H) => {
          var G = Vn(), Q = m(G);
          {
            var pe = (ee) => {
              var ie = vf();
              _(ee, ie);
            }, ge = (ee) => {
              var ie = _f(), Ve = m(ie), Me = v(m(Ve));
              rt(Me, 21, () => s(Rt), (W) => W.name, (W, q) => {
                var ve = cf(), Se = m(ve), Xe = x(Se, !0), Qe = v(Se), et = x(Qe, !0), Ye = v(Qe), vt = x(Ye, !0), Pe = v(Ye), st = x(Pe, !0), ke = v(Pe), Te = x(ke, !0);
                p(ve), M(
                  (Ne, ze) => {
                    E(Xe, s(q).name), E(et, s(q).driver), E(vt, s(q).mountpoint), E(st, Ne), E(Te, ze);
                  },
                  [
                    () => s(q).sizeBytes == null ? "nicht ermittelt" : nr(s(q).sizeBytes),
                    () => Qr(s(q).created)
                  ]
                ), _(W, ve);
              }), p(Me), p(Ve), p(ie), _(ee, ie);
            };
            V(Q, (ee) => {
              s(Rt).length === 0 ? ee(pe) : ee(ge, -1);
            });
          }
          p(G), _(H, G);
        };
        V(se, (H) => {
          s(d) === "loading" ? H(ne) : s(d) === "error" ? H(ae, 1) : s(u) === "overview" && s(A) ? H(xe, 2) : s(u) === "containers" || s(u) === "backups" ? H(je, 3) : s(u) === "images" ? H(it, 4) : s(u) === "networks" ? H(he, 5) : s(u) === "volumes" && H(Ze, 6);
        });
      }
      p(L), M(() => {
        y.disabled = s(w) || s(R), E(C, s(w) ? "Aktualisiert …" : "Aktualisieren"), _t(L, "aria-busy", s(w));
      }), Ae("click", y, () => {
        T(S, void 0), T(we, T(Ge, ""), !0), Wt(g);
      }), _($, K);
    };
    V(vr, ($) => {
      i() === "settings" ? $(yr) : s(f) ? $(Cr, 1) : $(kr, -1);
    });
  }
  return _(e, Rr), ia(Tr);
}
Zi(["click"]);
customElements.define("nexos-plugin-docker", as(pf, { containerAction: {}, apiBase: {}, view: {} }, [], [], { mode: "open" }, Ql));
