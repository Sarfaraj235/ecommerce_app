const Footer = () => {
  return (
    <footer className="bg-[#f3ece4] text-stone-700">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.3fr_0.9fr_0.9fr_0.9fr]">
          <div>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-[#1d1b16] text-white flex items-center justify-center text-xs font-semibold tracking-[0.2em]">
                SS
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.35em] text-stone-500">SS Fashion</p>
                <h3 className="text-2xl font-semibold text-stone-900 font-['Cormorant_Garamond',serif]">
                  Elevated Indian Wear
                </h3>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm text-stone-600">
              Thoughtfully curated collections for festive, work, and everyday dressing.
            </p>

            <div className="mt-6 rounded-2xl border border-white/70 bg-white/80 p-4 shadow-[0_12px_30px_-24px_rgba(15,23,42,0.35)] backdrop-blur">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-stone-500">
                Join the list
              </p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input
                  type="email"
                  placeholder="Email address"
                  className="w-full rounded-full border border-stone-200 bg-white px-4 py-2 text-sm text-stone-700 outline-none focus:border-stone-400"
                />
                <button className="rounded-full bg-[#1d1b16] px-5 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white hover:opacity-90">
                  Subscribe
                </button>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.3em] text-stone-500 mb-4">
              Company
            </h3>
            <ul className="space-y-2 text-sm">
              <li className="hover:text-stone-900 cursor-pointer">About</li>
              <li className="hover:text-stone-900 cursor-pointer">Blog</li>
              <li className="hover:text-stone-900 cursor-pointer">Press</li>
              <li className="hover:text-stone-900 cursor-pointer">Jobs</li>
              <li className="hover:text-stone-900 cursor-pointer">Partners</li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.3em] text-stone-500 mb-4">
              Help
            </h3>
            <ul className="space-y-2 text-sm">
              <li className="hover:text-stone-900 cursor-pointer">Shipping</li>
              <li className="hover:text-stone-900 cursor-pointer">Returns</li>
              <li className="hover:text-stone-900 cursor-pointer">Order Tracking</li>
              <li className="hover:text-stone-900 cursor-pointer">Support</li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.3em] text-stone-500 mb-4">
              Legal
            </h3>
            <ul className="space-y-2 text-sm">
              <li className="hover:text-stone-900 cursor-pointer">Privacy</li>
              <li className="hover:text-stone-900 cursor-pointer">Terms</li>
              <li className="hover:text-stone-900 cursor-pointer">Refund Policy</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-stone-200 pt-6 text-xs text-stone-500 sm:flex-row">
          <span>(c) {new Date().getFullYear()} SS Fashion. All rights reserved.</span>
          <div className="flex items-center gap-4 uppercase tracking-[0.2em]">
            <span className="hover:text-stone-700 cursor-pointer">Instagram</span>
            <span className="hover:text-stone-700 cursor-pointer">Pinterest</span>
            <span className="hover:text-stone-700 cursor-pointer">YouTube</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
