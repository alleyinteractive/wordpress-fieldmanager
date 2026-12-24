/**
 * Initialize Fieldmanager fields in the block editor's Meta Boxes panel.
 *
 * Fieldmanager skips fields that are not visible. The block editor panel is a
 * React component, so it fires none of the events Fieldmanager listens for.
 */
( function( $, wp ) {
	var PANEL_SELECTOR = '.edit-post-layout__metaboxes';
	var MAX_FRAMES = 30;
	var IFRAME_SUFFIX = '_ifr';

	function isPanelOpen() {
		var prefs = wp.data.select( 'core/preferences' );
		return !! ( prefs && prefs.get( 'core/edit-post', 'metaBoxesMainIsOpen' ) );
	}

	function initVisibleFields() {
		$( document ).trigger( 'fm_collapsible_toggle' ).trigger( 'fm_activate_tab' );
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

	// A moved iframe loads a blank document, but TinyMCE keeps the old one.
	function restartEditorIfStale( iframe ) {
		var id = iframe.id.slice( 0, -IFRAME_SUFFIX.length );
		var editor = window.tinymce && window.tinymce.get( id );
		var textarea = document.getElementById( id );

		if (
			! editor ||
			! editor.initialized ||
			! textarea ||
			! textarea.classList.contains( 'fm-richtext' ) ||
			editor.getDoc() === iframe.contentDocument ||
			0 === iframe.getClientRects().length
		) {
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
			restartEditorIfStale( target );
		}
	}, true );

	var wasOpen = isPanelOpen();

	wp.data.subscribe( function() {
		var isOpen = isPanelOpen();

		if ( isOpen && ! wasOpen ) {
			initWhenPanelVisible( MAX_FRAMES );
		}

		wasOpen = isOpen;
	} );
}( jQuery, window.wp ) );
