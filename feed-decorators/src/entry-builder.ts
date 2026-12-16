import { ZappEntry } from './feed-builder';
import { ActionsBuilder } from './actions-builder';

/**
 * Optional targeting metadata attached to an `extensions.entry_action` item.
 */
export interface EntryActionOptions {
  /** Stable identifier referenced from a Zapp cell button via `entry_action:<actionKey>`. */
  actionKey?: string;
  /** When `true`, hides this action from the wildcard `entry_actions` overflow menu expansion. */
  targetOnly?: boolean;
}

/**
 * A generic builder for ZappEntry, allowing strongly-typed semantic action construction
 * through a custom TActionBuilder that extends ActionsBuilder.
 */
export class EntryBuilder<
  TActionBuilder extends ActionsBuilder = ActionsBuilder,
> {
  protected entry: any; // Using any to support non-standard Zapp properties like title, content, media_group
  protected actionBuilder: TActionBuilder;

  constructor(
    actionBuilder: TActionBuilder,
    baseEntry: Partial<ZappEntry> = {},
  ) {
    this.entry = { ...baseEntry };
    this.actionBuilder = actionBuilder;
  }

  /**
   * Set the title of the entry
   */
  setTitle(title: string): this {
    this.entry.title = title;
    return this;
  }

  /**
   * Add a cover image to the entry's media_group
   */
  addCoverImage(opts: { url: string | null; key?: string }): this {
    if (!this.entry.media_group) {
      this.entry.media_group = [{ type: 'image', media_item: [] }];
    }

    const mainGroup = this.entry.media_group[0];
    mainGroup.media_item.push({
      key: opts.key || 'image_base',
      src: opts.url,
    });

    return this;
  }

  /**
   * Add a cover image referenced by a client-resolved asset alias.
   *
   * Instead of embedding an image URL, the backend emits a compact `alias`
   * that the client resolves into a concrete image `src` (e.g. via a feed
   * decorator). Interchangeable with {@link addCoverImage}.
   */
  addCoverImageByAlias(alias: string, key: string = 'image_base'): this {
    if (!this.entry.media_group) {
      this.entry.media_group = [{ type: 'image', media_item: [] }];
    }

    const mainGroup = this.entry.media_group[0];
    mainGroup.media_item.push({
      key,
      alias,
    });

    return this;
  }

  /**
   * Set the stream content of the entry
   */
  setStream(opts: { url: string; type?: string }): this {
    this.entry.content = {
      src: opts.url,
      type: opts.type || 'application/octet',
    };
    return this;
  }

  /**
   * Add generic extensions
   */
  addExtension(key: string, value: any): this {
    if (!this.entry.extensions) {
      this.entry.extensions = {};
    }
    this.entry.extensions[key] = value;
    return this;
  }

  /**
   * Sets the `upNextFeed` entry extension (`entry.extensions.upNextFeed`) on this entry.
   *
   * Used by the client queue manager to resolve and append continuous playback recommendations
   * when playback reaches the end of the queue. Decorating all items in a playlist ensures queue
   * chaining remains resilient even if the user dynamically reorders tracks or deletes the tail item.
   *
   * @param feed - Up next feed URL string or Pipes DataSource configuration object.
   */
  setUpNextFeed(feed: string | Record<string, any>): this {
    return this.addExtension('upNextFeed', feed);
  }

  /**
   * Turns the entry into a cell that only runs its tap actions.
   *
   * A plain cell navigates by its own type **after** its actions have run,
   * whatever they returned, so an action chain can never stop it. An `action`
   * cell does not, which is what lets a chain decide. Its link goes with it:
   * the client opens an action cell's link as a url scheme, and an https link
   * is a scheme no plugin handles.
   */
  asActionCell(): this {
    delete this.entry.link;
    this.entry.type = { value: 'action' };

    return this;
  }

  /**
   * Marks the entry for the cell style's lock badge.
   *
   * The style reads one path — its `lock_badge_data_key` — and treats a
   * **truthy** value as unlocked, a falsy one as locked, and a missing key as
   * no badge at all. So an entry says it is locked, says it is unlocked, or
   * says nothing and wears no badge.
   *
   * @param unlocked whether the viewer may open this entry
   * @param key the extension the cell style is configured to read
   */
  setLockBadge(unlocked: boolean, key: string = 'unlocked'): this {
    return this.addExtension(key, unlocked);
  }

  /**
   * Sets the `collection_up_next_feed` entry extension (`entry.extensions.collection_up_next_feed`) on this entry.
   *
   * Attached to items inside a collection (album, playlist, series) so the client queue manager
   * can load all remaining collection items after the selected item when starting direct playback.
   *
   * @param feed - Collection continuation feed URL string or Pipes DataSource configuration object.
   */
  setCollectionUpNextFeed(feed: string | Record<string, any>): this {
    return this.addExtension('collection_up_next_feed', feed);
  }

  /**
   * Add actions using the specific action builder
   */
  addActions(): TActionBuilder {
    return this.actionBuilder;
  }

  /**
   * Build actions for an entry_action menu item
   */
  addEntryAction(
    title: string,
    iconURL: string,
    actionBuilder: ActionsBuilder,
    dismissOnAction: boolean = true,
    opts?: EntryActionOptions,
  ): this {
    const actions = actionBuilder.build();

    if (!this.entry.extensions) this.entry.extensions = {};
    if (!this.entry.extensions.entry_action)
      this.entry.extensions.entry_action = [];

    this.entry.extensions.entry_action.push({
      ...(opts?.actionKey !== undefined ? { action_key: opts.actionKey } : {}),
      ...(opts?.targetOnly !== undefined
        ? { target_only: opts.targetOnly }
        : {}),
      button: {
        title,
        iconURL,
      },
      dismiss_on_action: dismissOnAction,
      actions,
    });

    return this;
  }

  /**
   * Build actions for an entry_action menu item using a client-resolved action alias.
   *
   * Instead of embedding a label and icon URL in the feed, the backend emits a
   * compact `alias` that the client resolves into the concrete label and icon
   * (e.g. via a feed decorator). This keeps presentation resources out of the
   * backend while remaining interchangeable with {@link addEntryAction}.
   */
  addEntryActionByAlias(
    alias: string,
    actionBuilder: ActionsBuilder,
    dismissOnAction: boolean = true,
    opts?: EntryActionOptions,
  ): this {
    const actions = actionBuilder.build();

    if (!this.entry.extensions) this.entry.extensions = {};
    if (!this.entry.extensions.entry_action)
      this.entry.extensions.entry_action = [];

    this.entry.extensions.entry_action.push({
      ...(opts?.actionKey !== undefined ? { action_key: opts.actionKey } : {}),
      ...(opts?.targetOnly !== undefined
        ? { target_only: opts.targetOnly }
        : {}),
      button: {
        alias,
      },
      dismiss_on_action: dismissOnAction,
      actions,
    });

    return this;
  }

  /**
   * Delegate an `extensions.entry_action` item's UI (label, icon, active state)
   * and tap behavior to an installed client action plugin (`button.plugin_id`),
   * such as `local_storage_favourites_action` or `navigation_action`.
   */
  addEntryActionByPluginId(
    pluginId: string,
    opts?: EntryActionOptions & {
      dismissOnAction?: boolean;
      actionBuilder?: ActionsBuilder;
    },
  ): this {
    if (!this.entry.extensions) this.entry.extensions = {};
    if (!this.entry.extensions.entry_action)
      this.entry.extensions.entry_action = [];

    const actions = opts?.actionBuilder?.build();

    this.entry.extensions.entry_action.push({
      ...(opts?.actionKey !== undefined ? { action_key: opts.actionKey } : {}),
      ...(opts?.targetOnly !== undefined
        ? { target_only: opts.targetOnly }
        : {}),
      button: {
        plugin_id: pluginId,
      },
      ...(opts?.dismissOnAction !== undefined
        ? { dismiss_on_action: opts.dismissOnAction }
        : {}),
      ...(actions !== undefined ? { actions } : {}),
    });

    return this;
  }

  /**
   * Build the final ZappEntry
   */
  build(): ZappEntry {
    const actions = this.actionBuilder.build();
    const extensions: Record<string, any> = {
      ...(this.entry.extensions || {}),
    };

    if (actions.length > 0) {
      extensions.tap_actions = {
        actions,
      };
    }

    return {
      ...this.entry,
      extensions,
    };
  }
}
