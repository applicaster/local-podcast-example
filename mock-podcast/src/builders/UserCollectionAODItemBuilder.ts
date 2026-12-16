import { EntryBuilder, ActionsBuilder } from '@lib/feed-decorators';

export class UserCollectionAODItemBuilder extends EntryBuilder {
  private readonly baseUrl: string;

  constructor(baseEntry: any, baseUrl?: string) {
    super(new ActionsBuilder(), baseEntry);
    this.baseUrl = baseUrl || 'http://localhost:3000';
  }

  addToPlaylist(opts?: { itemId?: string; baseUrl?: string }) {
    const activeBaseUrl = opts?.baseUrl || this.baseUrl;
    const actionBuilder = new ActionsBuilder();
    actionBuilder.addAction({
      type: 'openBottomSheet',
      options: {
        modal_presentation: {
          type: 'bottom_sheet',
          style_variant: 'modal_bottom_sheet',
        },
        header: {
          title: 'Select Playlist',
          subtitle: 'Add item to playlist',
        },
        content: {
          title: 'Your Collections',
          itemsUrl: `${activeBaseUrl}/user/collections?item_id=${opts?.itemId || this.entry.id}`,
          items: [],
        },
      },
    });

    this.addEntryActionByAlias('add_to_playlist', actionBuilder, false, {
      actionKey: 'add_to_playlist',
    });
    return this;
  }

  addToQueue() {
    const actionBuilder = new ActionsBuilder();
    actionBuilder.addToQueue().showToast('Added to queue');
    this.addEntryActionByAlias('add_to_queue', actionBuilder, true, {
      actionKey: 'add_to_queue',
    });
    return this;
  }

  addFavoriteButton(
    pluginId: string = 'local_storage_favourites_action',
    opts: { actionKey?: string; targetOnly?: boolean } = {
      actionKey: 'favorite_item',
      targetOnly: true,
    },
  ) {
    this.addEntryActionByPluginId(pluginId, opts);
    return this;
  }

  setUpNextFeed(feed?: string | Record<string, any>) {
    const target = feed || `${this.baseUrl}/media/up-next`;
    super.setUpNextFeed(target);
    return this;
  }
}
