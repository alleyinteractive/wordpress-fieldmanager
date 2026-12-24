/**
 * Initialize Fieldmanager fields in the block editor's Meta Boxes panel.
 *
 * Fieldmanager skips fields that are not visible. The block editor panel is a
 * React component, so it fires none of the events Fieldmanager listens for.
 *
 * This relies on WordPress internals: the `metaBoxesMainIsOpen` preference in
 * `core/edit-post` and the `.edit-post-layout__metaboxes` panel class. Tested on
 * WordPress 7.0.9 and 7.2. Check both if WordPress renames them.
 */
( function( $, wp ) {
	var PANEL_SELECTOR = '.edit-post-layout__metaboxes';
	var MAX_FRAMES = 30;
	var IFRAME_SUFFIX = '_ifr';
	var IFRAME_SELECTOR = 'iframe[id$="' + IFRAME_SUFFIX + '"]';
	var POSTBOX_HANDLE_SELECTOR = '.postbox-header, .hndle, .handlediv';

	function isPanelOpen() {
		var prefs = wp.data.select( 'core/preferences' );
		return !! ( prefs && prefs.get( 'core/edit-post', 'metaBoxesMainIsOpen' ) );
	}

	function initVisibleFields() {
		$( document ).trigger( 'fm_collapsible_toggle' );

		// Each `fm_activate_tab` adds a handler for every hidden sortable, so only
		// trigger it when a visible sortable still needs to start.
		if ( $( '.fmjs-sortable:visible' ).not( '.ui-sortable' ).length ) {
			$( document ).trigger( 'fm_activate_tab' );
		}
	}

	// The store changes before React removes the `hidden` attribute.
	function initWhenPanelVisible( framesLeft ) {
		var panel = document.querySelector( PANEL_SELECTOR );

		if ( framesLeft > 0 && ( ! panel || panel.hasAttribute( 'hidden' ) ) ) {
			window.requestAnimationFrame( function() {
				initWhenPanelVisible( framesLeft - 1 );
			} );
			return;
		}

		initVisibleFields();
	}

	// A moved iframe loads a blank document, but TinyMCE keeps the old one. If the
	// iframe is hidden, wait for it to show, up to `framesLeft` frames.
	function restartEditorIfStale( iframe, framesLeft ) {
		var id = iframe.id.slice( 0, -IFRAME_SUFFIX.length );
		var editor = window.tinymce && window.tinymce.get( id );
		var textarea = document.getElementById( id );

		if (
			! editor ||
			! editor.initialized ||
			! textarea ||
			! textarea.classList.contains( 'fm-richtext' ) ||
			editor.getDoc() === iframe.contentDocument
		) {
			return;
		}

		if ( 0 === iframe.getClientRects().length ) {
			if ( framesLeft > 0 ) {
				window.requestAnimationFrame( function() {
					restartEditorIfStale( iframe, framesLeft - 1 );
				} );
			}
			return;
		}

		editor.save();
		editor.remove();
		textarea.classList.remove( 'fm-tinymce' );
		initVisibleFields();
	}

	document.addEventListener( 'load', function( event ) {
		var target = event.target;

		if ( target instanceof HTMLIFrameElement && target.id.slice( -IFRAME_SUFFIX.length ) === IFRAME_SUFFIX ) {
			restartEditorIfStale( target, 0 );
		}
	}, true );

	// Fieldmanager does not start colorpicker or sortable fields when a box opens.
	// It also skips a rich text field whose iframe reloaded inside a closed box,
	// because the field still has the started class. Check the box after a header
	// click. WordPress fires its toggle event through jQuery only.
	document.addEventListener( 'click', function( event ) {
		var target = event.target;
		var box = target instanceof Element && target.closest( POSTBOX_HANDLE_SELECTOR ) && target.closest( '.postbox' );

		if ( ! box ) {
			return;
		}

		window.requestAnimationFrame( function() {
			Array.prototype.forEach.call( box.querySelectorAll( IFRAME_SELECTOR ), function( iframe ) {
				restartEditorIfStale( iframe, MAX_FRAMES );
			} );
			initVisibleFields();
		} );
	}, true );

	var wasOpen = isPanelOpen();

	// Runs on every store change. The check is a single preference lookup, so it is cheap.
	wp.data.subscribe( function() {
		var isOpen = isPanelOpen();

		if ( isOpen && ! wasOpen ) {
			initWhenPanelVisible( MAX_FRAMES );
		}

		wasOpen = isOpen;
	} );
}( jQuery, window.wp ) );
