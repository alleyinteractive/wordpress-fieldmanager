/**
 * A minimal stand-in for `wp.data`, so fieldmanager-block-editor.js can run
 * without the block editor. Tests flip the Meta Boxes panel preference with
 * `fmTestStore.setOpen()`.
 */
( function() {
	var listeners = [];

	window.fmTestStore = {
		open: false,
		setOpen: function( open ) {
			this.open = open;
			listeners.forEach( function( listener ) {
				listener();
			} );
		}
	};

	window.wp = window.wp || {};
	window.wp.data = {
		select: function() {
			return {
				get: function( scope, key ) {
					return 'core/edit-post' === scope && 'metaBoxesMainIsOpen' === key ? window.fmTestStore.open : undefined;
				}
			};
		},
		subscribe: function( listener ) {
			listeners.push( listener );
			return function() {};
		}
	};
}() );
