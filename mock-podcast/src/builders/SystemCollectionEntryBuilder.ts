import { EntryBuilder, ActionsBuilder } from '@lib/feed-decorators';

export class SystemCollectionEntryBuilder extends EntryBuilder {
  constructor(baseEntry: any) {
    super(new ActionsBuilder(), baseEntry);
  }

  addAllToQueue(baseUrl: string, collectionId: string) {
    const actionBuilder = new ActionsBuilder();
    actionBuilder
      .addAllToQueue({
        url: `${baseUrl}/user/collections/${collectionId}`,
      })
      .showToast('Added to queue');

    this.addEntryActionByAlias('add_all_to_queue', actionBuilder, true, {
      actionKey: 'add_all_to_queue',
    });
    return this;
  }

  playAll(baseUrl: string, collectionId: string) {
    const actionBuilder = new ActionsBuilder();
    actionBuilder.addAllToQueue({
      url: `${baseUrl}/user/collections/${collectionId}`,
      position: 'top',
      startPlayback: true,
    });

    this.addEntryActionByAlias('play_all', actionBuilder, true, {
      actionKey: 'play_all',
    });
    return this;
  }


  addAllToPlaylist(baseUrl: string, collectionId: string) {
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
          subtitle: 'Add items to playlist',
        },
        content: {
          title: 'Your Collections',
          itemsUrl: `${baseUrl}/user/collections?collection_id=${collectionId}`,
          items: [],
        },
      },
    });

    this.addEntryActionByAlias('add_to_playlist', actionBuilder, false, {
      actionKey: 'add_to_playlist',
    });
    return this;
  }
}
