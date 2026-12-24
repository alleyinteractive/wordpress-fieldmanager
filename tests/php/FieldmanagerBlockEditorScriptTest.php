<?php

use PHPUnit\Framework\Attributes\Group;

/**
 * Tests the script that starts fields in the block editor's Meta Boxes panel.
 */
#[Group( 'scripts' )]
class FieldmanagerBlockEditorScriptTest extends FieldmanagerAssetsUnitTestCase {

	/**
	 * Switch the current screen to the post edit screen, in or out of the block editor.
	 *
	 * @param bool $is_block_editor Whether the screen is a block editor screen.
	 */
	protected function set_post_screen( bool $is_block_editor ): void {
		set_current_screen( 'post' );
		get_current_screen()->is_block_editor( $is_block_editor );
	}

	public function test_enqueued_on_block_editor_screen_with_a_field(): void {
		$this->set_post_screen( true );

		new Fieldmanager_RichTextArea( 'Test' );
		do_action( 'admin_enqueue_scripts' );

		$this->assertTrue( wp_script_is( 'fm_block_editor', 'enqueued' ) );
		$this->assertContains( 'fieldmanager_script', wp_scripts()->registered['fm_block_editor']->deps );
		$this->assertContains( 'wp-data', wp_scripts()->registered['fm_block_editor']->deps );
	}

	public function test_not_enqueued_on_classic_editor_screen(): void {
		$this->set_post_screen( false );

		new Fieldmanager_RichTextArea( 'Test' );
		do_action( 'admin_enqueue_scripts' );

		$this->assertFalse( wp_script_is( 'fm_block_editor', 'enqueued' ) );
	}

	public function test_not_enqueued_on_block_editor_screen_without_a_field(): void {
		$this->set_post_screen( true );

		do_action( 'admin_enqueue_scripts' );

		$this->assertFalse( wp_script_is( 'fm_block_editor', 'enqueued' ) );
	}
}
