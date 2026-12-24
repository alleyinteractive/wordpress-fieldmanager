(function( QUnit, $ ) {

	module( 'fieldmanager-block-editor', {
		beforeEach: function() {
			fmTestStore.setOpen( false );
			this.collapsibleToggles = 0;
			this.activateTabs = 0;

			var test = this;
			$( document )
				.on( 'fm_collapsible_toggle.blockEditorTest', function() { test.collapsibleToggles++; } )
				.on( 'fm_activate_tab.blockEditorTest', function() { test.activateTabs++; } );
		},
		afterEach: function() {
			$( document ).off( '.blockEditorTest' );
			$( '#fm-test-panel' ).removeAttr( 'hidden' );
			fmTestStore.setOpen( false );
		}
	});

	QUnit.test( "Opening the panel triggers fm_collapsible_toggle", function( assert ) {
		fmTestStore.setOpen( true );
		assert.equal( this.collapsibleToggles, 1, "Opening the panel should trigger the event once" );

		fmTestStore.setOpen( false );
		assert.equal( this.collapsibleToggles, 1, "Closing the panel should not trigger the event" );

		fmTestStore.setOpen( true );
		assert.equal( this.collapsibleToggles, 2, "Opening the panel again should trigger the event again" );
	});

	QUnit.test( "Waits for the panel to lose the hidden attribute", function( assert ) {
		var done = assert.async();
		var test = this;

		$( '#fm-test-panel' ).attr( 'hidden', 'hidden' );
		fmTestStore.setOpen( true );
		assert.equal( this.collapsibleToggles, 0, "Should not trigger while the panel is hidden" );

		$( '#fm-test-panel' ).removeAttr( 'hidden' );
		window.requestAnimationFrame( function() {
			window.requestAnimationFrame( function() {
				assert.equal( test.collapsibleToggles, 1, "Should trigger once the panel is shown" );
				done();
			});
		});
	});

	QUnit.test( "Triggers fm_activate_tab only when a visible sortable has not started", function( assert ) {
		fmTestStore.setOpen( true );
		assert.equal( this.activateTabs, 0, "Should not trigger when every visible sortable has started" );

		var $pending = $( '<ul class="fmjs-sortable"><li class="fm-item"><span class="fmjs-drag"></span>One</li></ul>' ).appendTo( '#qunit-fixture' );
		assert.notOk( $pending.sortable( 'instance' ), "A sortable added after load should not have started" );

		fmTestStore.setOpen( false );
		fmTestStore.setOpen( true );
		assert.equal( this.activateTabs, 1, "Should trigger when a visible sortable has not started" );
		assert.ok( $pending.sortable( 'instance' ), "The sortable should start" );

		fmTestStore.setOpen( false );
		fmTestStore.setOpen( true );
		assert.equal( this.activateTabs, 1, "Should not trigger again once the sortable has started" );
	});

})( QUnit, jQuery );
