
# Behaviors

Enables visual (non-interactive) highlight for the cell/cells based on the match of an entry property (usually `id`) and a constant or some app state dynamic value:
- storage key (`@{ctx/namespace.key}`)
- screen state key (`@{screen/key}`)
- currently played entry id (`now_playing`, always single-select) (todo: need to change to `@{player/entry.id}`. Currently its not exposed and comes from Zapp cell style, so not a problem)
- subscribed push topics (`@{push/topics}`, always multi-select)
- and so on.
Can be combined with actions to make component behave as a single/multiselect UI control.

#### SingleSelect

`current_selection` can use an `@ notation` path or a *string* value.
`selector` is a dot separated path to the entry property that will be compared with the `current_selection` resolved value. Entry id will be used if field is not provided.

```
  "behavior": {
    "select_mode": "single",
    "current_selection": "@{ctx/user_preferences.genres}",
    "selector": "extensions.tag"
  }
```

Constant current selection can be used for example to highlight a specific cell:

```
  "behavior": {
    "select_mode": "single",
    "current_selection": "premium",
    "selector": "extensions.subscription_type"
  }
```

#### MultiSelect

Constant `current_selection` is passed as an **array** of values (**NOT** a comma-separated strings!):

```
  "behavior": {
    "select_mode": "multi",
    "current_selection": ["horror", "action", "comedy"],
    "selector": "extensions.tag"
  }
```

`current_selection` can also use an *@ notation* path to use dynamic value resolving. For some value providers (storages, screen data) `select_mode` is required to interpret storage value (always a string) as an array of comma-separated values.

```
  "behavior": {
    "select_mode": "multi",
    "current_selection": "@{ctx/user_preferences.genres}",
    "selector": "extensions.tag"
  }
```

# Actions

Basic actions that can be executed on a cell click and from some other triggers.

# Actions list

## Generic actions

### Entry Action Targeting (`action_key`, `target_only`, `button.plugin_id`)

Each item inside `entry.extensions.entry_action[]` can declare optional targeting and button presentation fields so Zapp cell buttons can bind directly to a feed action via `entry_action:<action_key>`.

```ts
type EntryActionButton = {
  alias?: string;      // Client-resolved label + icon alias (e.g. "play_all", "add_to_queue")
  title?: string;      // Explicit display label (or use label)
  label?: string;      // Alias for title
  iconURL?: string;    // Direct icon URL (https://, http://, or /...)
  plugin_id?: string;  // Installed client plugin ID for stateful UI actions
};

type EntryAction = {
  id?: string;
  alias?: string;
  action_key?: string;
  target_only?: boolean;
  button?: EntryActionButton;
  dismiss_on_action?: boolean;
  actions?: ZappAction[];
};
```

| Property | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| **`action_key`** | `string` | No | Any arbitrary string (not a reserved ID) referenced from a Zapp cell button's **Action Identifier** (`entry_action:<action_key>`). Matched after trimming whitespace. |
| **`target_only`** | `boolean` | No | When `true`, hides this item from default `entry_actions` overflow/right-click menu expansion so it only appears where explicitly targeted. |
| **`button.alias`** | `string` | No | Client-resolved label and icon alias (for example `"play_all"`, `"add_all_to_queue"`, `"add_to_queue"`). Preferred over hardcoded `title`/`iconURL`. |
| **`button.plugin_id`** | `string` | No | Installed client plugin identifier (for example `"local_storage_favourites_action"`, `"local_storage_favourites_action_web"`, `"navigation_action"`, `"trailer_action"`). Delegates icon, label, active state, and execution to that plugin. |
| **`button.title` / `button.label`** | `string` | No | Display label used on cell buttons and as a fallback in the Web popup menu when `button.alias` is omitted. |
| **`button.iconURL`** | `string` | No | Direct icon URL (`https://`, `http://`, or app-relative `/...`) used on cell buttons and in the Web popup menu when `button.alias` is omitted. |

#### Client Behavior (Mobile & Web)
- **Explicit targeting:** Configure a cell button with `Custom Action` (`custom_action`) and set `button{1,2,3}_action_identifier` to `entry_action:<action_key>`. If the entry does not declare a matching `action_key`, the button is hidden.
- **Overflow deduplication:** Active cell buttons promoted via `entry_action:<action_key>` are automatically excluded from wildcard `entry_actions` overflow menus while leaving explicit `entry_action:<key>` menu entries working.
- **Builder helper (`@lib/feed-decorators`):** Use `addEntryAction(..., { actionKey, targetOnly })`, `addEntryActionByAlias(..., { actionKey, targetOnly })`, or `addEntryActionByPluginId(pluginId, { actionKey, targetOnly })`.

#### Examples
```json
{
  "entry": [
    {
      "id": "track-1",
      "title": "Episode 1",
      "extensions": {
        "entry_action": [
          {
            "action_key": "play_item",
            "target_only": true,
            "button": {
              "title": "Play",
              "iconURL": "https://cdn.example.com/icons/play.svg"
            },
            "actions": [
              {
                "type": "addAllToQueue",
                "options": {
                  "url": "https://api.example.com/tracks/track-1.json",
                  "startPlayback": true
                }
              }
            ]
          },
          {
            "action_key": "favorite_item",
            "target_only": true,
            "button": {
              "plugin_id": "local_storage_favourites_action"
            }
          }
        ]
      }
    }
  ]
}
```

### sendCloudEvent

If `inflateData` is **true**, data params that use **@ syntax** will be inflated.

```
{
  "type": "sendCloudEvent",
  "options": {
    "url": "https://tbn-dsp-curation-api-stage.tbnstage.com/v1/save_network",
    "type": "com.applicaster.selector.action.v1",
    "subject": "preference_selection",
    "data": {
       "entry": "@{entry/}",
       "pin_code": "@{ctx/parent_lock.pin}",
       "const_value": "some_value"
     },
     "inflateData": true,
  }
}
```

### showToast

Displays a toast notification on the screen.

#### Options:
*   `message` (**required**, string): Main text displayed in the toast notification.
*   `id` (optional, string): Unique identifier for the toast. If re-shown with an active id, the existing toast content is updated in place.
*   `extraMessage` (optional, string): Secondary line of text. TV renderers display this as a subtitle; mobile renderers ignore it.
*   `timeout` (optional, number): Duration in milliseconds before the toast auto-hides. Defaults to `4000` (4 seconds) if omitted. Pass `0` to keep the toast persistent until manually dismissed.
*   `style` (optional, object): Custom style properties for the toast:
    *   `backgroundColor` (optional, string): Background color of the toast (e.g., `"#000000"`, `"rgba(0, 0, 0, 0.8)"`).
    *   `color` (optional, string): Text color of the message (e.g., `"#FFFFFF"`).
    *   `fontFamily` (optional, string): Font family for the text.
    *   `fontSize` (optional, number): Font size in points.
    *   `lineHeight` (optional, number): Line height in points.
    *   `letterSpacing` (optional, number): Letter spacing in points.

#### Example:

```json
{
  "type": "showToast",
  "options": {
    "message": "Added to queue",
    "extraMessage": "Up next in your playlist",
    "timeout": 4000,
    "style": {
      "backgroundColor": "#1A1A1A",
      "color": "#FFFFFF",
      "fontSize": 14
    }
  }
}
```

### appRestart

Performs application hot restart. **Must be the last action in the list**.

```
{
  "type": "appRestart"
}
```

### switchLayout

Layout selection is persistent, but only applied if the Layout Manager Plugin is not present in the app.

```
{
  "type": "switchLayout",
  "options": {
    "layoutId": "5c1e9884-3161-4be4-8519-224392b8ee86"
  }
}
```

Can be combined with a `behavior` feed extension to highlight an entry corresponding to the current layout. `selector` can be used when layout id is stored in the entry extension instead of entry id.

```
"behavior": {
  "current_selection": "@{ctx/active_layout_id}",
  "select_mode": "single"
}
```

### navigateToScreen

Navigates to the screen that associated with type provided in `typeMapping`. Recommended to be the last action in the list.

```
{
  "type": "navigateToScreen",
  "options": {
    "typeMapping": "devices"
  }
}
```

## Queue & Playback Actions

### addToQueue

Adds the current entry (`context.entry`) to the manual **Next in Queue** section.

#### Options:
* `position` (optional, `"top" | "bottom"`, default `"bottom"`): Where to insert the entry in **Next in Queue**.
* `startPlayback` (optional, boolean, default `false`): When `true`, starts playing the entry immediately.

```json
{
  "type": "addToQueue",
  "options": {
    "position": "bottom"
  }
}
```

Can be paired with `showToast` in an entry action:

```json
{
  "alias": "add_to_queue",
  "actions": [
    {
      "type": "addToQueue",
      "options": {}
    },
    {
      "type": "showToast",
      "options": {
        "message": "Added to queue"
      }
    }
  ]
}
```

### addAllToQueue (Play All & Bulk Enqueue)

Resolves a collection or playlist feed and enqueues all playable entries into the local playback queue. Supports initiating immediate playback ("Play All").

#### Options:
* `url` (optional, string): The feed URL containing the collection/playlist items to fetch and enqueue. If omitted, falls back to `context.entry.content.src`.
* `target` (optional, `"manual" | "auto"`, default `"manual"`): Queue section to enqueue into (**Next in Queue** vs **Next Up**).
* `position` (optional, `"top" | "bottom"`, default `"bottom"`):
  * `"bottom"`: Appends all fetched items to the end of the target queue section.
  * `"top"`: Inserts all fetched items at the head of the target queue section (immediately following the currently playing track).
* `startPlayback` (optional, boolean, default `false`):
  * When `true`, starts playing the first item of the enqueued collection immediately and loads remaining tracks according to `target`, implementing **"Play All"**.

#### Examples:

**1. Bulk Add Collection to Queue ("Add All to Queue"):**
```json
{
  "type": "addAllToQueue",
  "options": {
    "url": "https://api.example.com/playlists/favorites.json",
    "position": "bottom",
    "startPlayback": false
  }
}
```

**2. Play All Collection ("Play All"):**
```json
{
  "type": "addAllToQueue",
  "options": {
    "url": "https://api.example.com/playlists/favorites.json",
    "position": "top",
    "startPlayback": true
  }
}
```


## Screen scoped actions

Note that unlike storage, screen state is not persistent and will be lost when the screen is closed, and does not have namespace.

### screenSetVariable

Sets screen state variable to a value.
Value is taken:
* from the path stored in `selector` property if present in options. If path is missing in entry or values is not string, error will be thrown.
* `entry.extensions.tag` if present.
* `entry.id` otherwise.

Note that syntax for screen statie is different from storage: it only accepts single value, and there is no namespaces.

```
{
  "type": "screenSetVariable",
  "options": {
    "key": "apply_filter",
    "value": "true",
    "selector": "extensions.tag"
  }
}
```

### screenToggleFlag

Adds or removes tag to comma separated list of unique tags in screen state variable.
Value is taken:
 * from `tag` option, if present. Does not require entry context in this case. TODO: Not implemented yet!
 * from the path stored in `selector` property if present in options. If path is missing in entry or values is not string, error will be thrown.
 * `entry.extensions.tag` if present.
 * `entry.id` otherwise.

```
{
  "type": "screenToggleFlag",
  "options": {
    "key": "selected_genres",
    "tag": "horror",
    "selector": "extensions.tag"
  }
}
```

### refreshComponent

Reloads feed backing up current component.
Later, ability to pass components ID or data feeds URLs to be refreshed will be added.
```
{
  "type": "refreshComponent",
  "options": {}
}
```

## Language selector plugin actions

### setUILanguage

Sets app language and restarts the application to apply the change.
If `noConfirmation` is set to true, the action will be executed without confirmation dialog.

```
{
  "type": "setUILanguage",
  "options": {
    "languageCode": "en-UK",
    "noConfirmation": true
  }
}
```

## Storage Actions

### localStorageSet

Sets local storage keys values in for namespaces provided in `content` option.

```
{
   "type": "localStorageSet",
   "options": {
      "content": {
         "user_preferences": {
            "profile": 154970
         }
      }
   }
}
```

### sessionStorageSet

Sets session storage keys values in for namespaces provided in `content` option.

```
{
   "type": "sessionStorageSet",
   "options": {
      "content": {
         "user_preferences": {
            "profile": 154970
         }
      }
   }
}
```

### localStorageToggleFlag

Adds or removes tag to comma separated list of unique tags in local storage key in the provided namespace.
Tag value is taken:
 * from `tag` option, if present. Does not require entry context in this case. TODO: Not implemented yet!
 * from the path stored in `selector` property if present in options. If path is missing in entry or values is not string, error will be thrown.
 * `entry.extensions.tag` if present.
 * `entry.id` otherwise.
Note that unlike `localStorageSet`, only single key is supported in the options, since passing multiple namespaces and keys does not makes sense.

`max_items` is the maximum number of items that can be stored in the list. If the limit is reached, item will not be added, and `cancel` will be generated. No limit by default.

```
{
   "type": "localStorageToggleFlag",
   "options": {
      "key": "user_preferences.genres",
      "tag": "horror",
      "selector": "extensions.genre_tag",
      "max_items": 3
   }
}
```

### sessionStorageToggleFlag

Adds or removes tag to comma separated list of unique tags in session storage key in the provided namespace.
Tag value is taken:
 * from `tag` option, if present. Does not require entry context in this case. TODO: Not implemented yet!
 * from the path stored in `selector` property if present in options. If path is missing in entry or values is not string, error will be thrown.
 * `entry.extensions.tag` if present.
 * `entry.id` otherwise.
Note that unlike `sessionStorageSet`, only single key is supported in the options, since passing multiple namespaces and keys does not makes sense.

`max_items` is the maximum number of items that can be stored in the list. If the limit is reached, item will not be added, and `cancel` will be generated. No limit by default.

```
{
   "type": "localStorageToggleFlag",
   "options": {
      "key": "user_preferences.genres",
      "selector": "extensions.genre_tag",
      "tag": "horror",
      "max_items": 3
   }
}
```

To do: Owned keys concept (“named key set”)

## UI actions

### openBottomSheet

Opens a bottom sheet menu surface specified by header and content options.

```json
{
  "type": "openBottomSheet",
  "options": {
    "modal_presentation": {
      "type": "bottom_sheet",
      "style_variant": "modal_bottom_sheet"
    },
    "header": {
      "title": "Edit Playlist",
      "subtitle": "My Playlist"
    },
    "content": {
      "title": "My Playlist",
      "itemsUrl": "https://server.com/user/collections/123?editable=true",
      "items": []
    }
  }
}
```

### showTextInput

Triggers a text input bottom sheet/dialog to create or edit text (e.g. playlist names). Defines UI labels and either a single `action` or an array of `actions` to invoke sequentially on submit (such as dispatching a cloud event, showing a toast notification, and refreshing the component).

```json
{
  "type": "showTextInput",
  "options": {
    "headerTitle": "Create New Playlist",
    "inputLabel": "Name your playlist",
    "defaultValue": "",
    "buttonLabel": "Create",
    "actions": [
      {
        "type": "sendCloudEvent",
        "options": {
          "url": "https://server.com/cloud-events",
          "type": "com.applicaster.collection.create.v1",
          "subject": "create_collection",
          "data": {
            "sourceCollectionId": "system_gsc"
          }
        }
      },
      {
        "type": "showToast",
        "options": {
          "message": "Playlist created."
        }
      },
      {
        "type": "refreshComponent"
      }
    ]
  }
}
```

### confirmDialog

Shows a confirmation dialog with provided message and title. If the user confirms, next action in the array will be executed. If the user cancels, execution chain will be cancelled without generating error.

Used before destructive playlist removal (`alias: "delete_collection"`). Keep `dismiss_on_action: false` so the actions sheet stays open behind the dialog. Cancel leaves the sheet; Confirm continues to `dismissBottomSheet` and `sendCloudEvent`.

```
{
  "type": "confirmDialog",
  "options": {
    "title": "Delete Playlist?",
    "message": "Are you sure you want to delete Morning Mix? This action can't be undone.",
    "okButtonText": "Delete",
    "cancelButtonText": "Cancel"
  }
}
```

The Playlist Experience plugin overwrites these strings from Studio localizations (`playlist_experience_delete_confirm_*`).

## First time user experience plugin actions

Available while First time user experience screen is open.

### completeFTUE

Completes and closes the currently opened First time user experience screen. Has no options at the moment.

```
{
   "type": "completeFTUE"
}
```

## Screen Hook Wrapper actions

### completeHook

Completes the currently opened screen hook wrapper hook with a desired result. Later will be available in the context of any hook.

```
{
   "type": "completeHook"
   "options": {
     "success": true
   }
}
```

```
{
   "type": "completeHook"
   "options": {
     "errorMessage": "You shall not pass!"
   }
}
```

Note: error will be logged to the x-ray, but will not be shown to the user.

# Roles

Roles are feed extensions that transform feeds on load by automatically injecting suitable actions and behaviors.

### push_topic

Makes the feed able to control push topics. Topic id comes from entry ID or path configured on the plugin level, like `extensions.tag`. Note that properties like `selector`, `initial_value` etc. are not supported, everything is controlled by push plugins configuration.

```
"extensions": {
  "role": "push_topic"
}
```

### language_selector

Makes feed perform as Language Selector feed by automatically injecting `setUILanguage` action and single selection behavior feed extensions. Language code is taken from `extensions.tag` if present, or entry `id`. Language code must match codes entered in Zapp Application settings.

### preference_editor

Role allows to set/remove/modify values in the local and session storages, or screen state.

#### Tags (multiselect) mode

Adds ability to use some storage values as *a comma separated list* of unique tags.

Optional key `scope` allows to select target storage level: "local", "session", "screen". Default is "local" (persistent).

Optional keys `initial_value` or `current_value` can be provided. Only one of them should be passed.
`initial_value` is used initialize the value in the storage, it its not present.
`current_value` is used to overwrite the value in the storage, even if it's already present.
Note that unlike behavior, key does not accept arrays, since storages only work with string types
TODO: we can add typecheck and additional processing to support both formats for convenience.

`max_items` is the maximum number of items that can be selected at once. Optional, no limit by default. Message will be presented if user attempts to add value over the limit. Note that if storage already holds values over the limit (for example ifvalue was loaded externally or the limit was introduced later), it will not be truncated.

Feed extension:

```
"extensions": {
  "role": "preference_editor",
  "preference_editor_options": {
    "select_mode": "multi",
    "key": "user_preferences.genres",
    "scope": "local",
    "initial_value": "horror,action,comedy",
    "current_value": "horror,action,comedy",
    "max_items": 3
  }
}
```

Old format with explicit `behavior` block to indicate selection mode (QB 13).

```
"extensions": {
  "role": "preference_editor",
  "behavior": {
    "select_mode": "multi",
    "current_selection": "@{ctx/user_preferences.genres}"
  },
  "preference_editor_options": {
    "key": "user_preferences.genres"
    "initial_value": "horror,action,comedy",
    "current_value": "horror,action,comedy",
    "max_items": 3
  }
}
```

Tag value is taken from entry `extensions.tag` if present, or entry id otherwise.
Entry extension example (optional):

```
"extensions": {
  "tag": "horror"
}
```

#### Single option (radiobutton) mode

Stores only single current value.

Optional key `scope` allows to select target storage level: "local", "session", "screen". Default is "local" (persistent).

Optional keys `initial_value` or `current_value` can be provided. Only one of them should be passed.
`initial_value`  is used initialize the value in the storage, it its not present.
`current_value` is used to overwrite the value in the storage, even if it's already present.

```
"extensions": {
  "role": "preference_editor",
  "preference_editor_options": {
    "select_mode": "single",
    "key": "user_preferences.region",
    "scope": "local",
    "initial_value": "us",
    "current_value": "us"
  }
}
```

Old format with explicit `behavior` block to indicate selection mode (QB 13).

```
"extensions": {
  "role": "preference_editor",
  "behavior": {
    "select_mode": "single",
    "current_selection": "@{ctx/user_preferences.region}"
  },
  "preference_editor_options": {
    "key": "user_preferences.region",
    "initial_value": "us",
    "current_value": "us"
  }
}
```

Value is taken from entry `extensions.tag` if present, or entry id otherwise.
Passing `selector` to generated behavior is not currently supported.

### collection_selector

Used for feeds where the user selects items or collections (e.g., choice lists or playlist selection). Works with a `behavior` block defining `select_mode` (`single` | `multi` | `none`) and `current_selection`.

Track add/remove (`GET /user/collections?item_id=<id>`) uses `select_mode: "multi"` with `current_selection` highlighting membership.

Add-all-to-playlist / merge (`GET /user/collections?collection_id=<id>`) uses `select_mode: "none"`. Each target row's `tap_actions` run:

```json
{
  "tap_actions": {
    "actions": [
      {
        "type": "sendCloudEvent",
        "options": {
          "url": "https://server.com/cloud-events",
          "type": "com.applicaster.collection.add.collection.v1",
          "subject": "add_collection_to_collection",
          "data": {
            "collectionId": "playlist-1",
            "sourceCollectionId": "system_gsc"
          }
        }
      },
      {
        "type": "showToast",
        "options": {
          "message": "Added to playlist"
        }
      },
      {
        "type": "refreshComponent"
      },
      {
        "type": "dismissBottomSheet",
        "options": {}
      }
    ]
  }
}
```

```json
{
  "extensions": {
    "role": "collection_selector",
    "behavior": {
      "select_mode": "multi",
      "current_selection": [
        "playlist-1"
      ]
    }
  }
}
```

### dynamic_collection

Declares an editable collection feed (e.g., custom playlists, playback queue, or playlist management screens) where items can be managed dynamically (reordered, removed, added, or deleted) by client renderers.

When a feed is tagged with `"role": "dynamic_collection"`, the client UI renderer adapts from a static read-only view to an interactive editable interface driven by `dynamic_collection_options`.

#### 1. Configuration & Properties Table

| Property | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| **`postUrl`** | `string` | **Yes** | The HTTPS endpoint URL where the client renderer dispatches standard Applicaster Cloud Events (`POST`) when the user performs a mutation. |
| **`operations`** | `string` | **Yes** | A comma-separated string of enabled mutation operations. Supported values:<br>• `"remove"`: Enables row delete/remove affordances (e.g., trash icon, swipe-to-delete).<br>• `"reorder"`: Enables drag-and-drop handles for reordering rows.<br>• `"add"`: Enables an "+ Add" or "+ Create" primary action button in the list header or empty state.<br>• *Combinations:* `"remove,reorder"`, `"add,remove,reorder"`, `"add"`. |
| **`events`** | `object` | *Optional* | A mapping of interactive event triggers to arrays of Zapp actions.<br>• **`events.add`** (`ActionPayload[]`): An array of actions executed when the user clicks the add/create button (typically opening a `showTextInput` modal that sends a `com.applicaster.collection.create.v1` Cloud Event). |

#### 2. Client Renderer UI Behavior & Affordance Injection

The client renderer inspects the string provided in `operations` to dynamically inject UI controls without requiring dedicated client-side styles or layout variants:
*   **`remove`**: Adds a delete/remove affordance to each row item (swipe-to-delete gesture, trailing delete icon, or context menu option).
*   **`reorder`**: Renders drag-and-drop handles on each row item, allowing visual reordering.
*   **`add`**: Renders a primary create/add button in the UI toolbar, header, or list footer.

#### 3. Required Item-Scoped Entry Actions (`remove_item` and `reorder_item`)

When you declare `"operations": "remove,reorder"` in `dynamic_collection_options` at the **feed level**, the client renderer knows *which UI affordances* to inject (e.g., swipe-to-delete gesture, trash can icon, or drag-and-drop handles). However, to know *what action payload to execute* when the user interacts with an individual row item, **every entry in the feed MUST define corresponding item-scoped actions in `extensions.entry_action` (or `extensions.entry_actions`)**:

*   **`remove` operation** -> requires an entry action with **`alias: "remove_item"`**.
    *   When the user taps the row delete button or swipes to delete, the client renderer executes the item's `remove_item` action array (typically sending a `sendCloudEvent` action with `com.applicaster.collection.remove.v1` for tracks or `com.applicaster.collection.delete.v1` for playlists).
*   **`reorder` operation** -> requires an entry action with **`alias: "reorder_item"`**.
    *   When the user drags and drops a row using the reorder handle, the client renderer executes the item's `reorder_item` action array (typically sending a `sendCloudEvent` action with `com.applicaster.collection.reorder.v1`).

##### Item-Scoped Entry Actions Schema (`extensions.entry_action` on each entry):
```json
{
  "entry": [
    {
      "id": "song-123",
      "title": "Retro",
      "extensions": {
        "entry_action": [
          {
            "button": {
              "alias": "remove_item"
            },
            "dismiss_on_action": true,
            "actions": [
              {
                "type": "sendCloudEvent",
                "options": {
                  "url": "https://server.com/cloud-events",
                  "type": "com.applicaster.collection.remove.v1",
                  "subject": "remove_item_from_collection",
                  "data": {
                    "collectionId": "my-playlist-id",
                    "itemId": "song-123"
                  }
                }
              },
              {
                "type": "refreshComponent"
              }
            ]
          },
          {
            "button": {
              "alias": "reorder_item"
            },
            "dismiss_on_action": false,
            "actions": [
              {
                "type": "sendCloudEvent",
                "options": {
                  "url": "https://server.com/cloud-events",
                  "type": "com.applicaster.collection.reorder.v1",
                  "subject": "reorder_item_in_collection",
                  "data": {
                    "collectionId": "my-playlist-id"
                  }
                }
              },
              {
                "type": "refreshComponent"
              }
            ]
          }
        ]
      }
    }
  ]
}
```

#### 4. Cloud Event Routing Table (Dispatched by Client)

When an interactive operation occurs, the client renderer dispatches a JSON Cloud Event via HTTP `POST` to `postUrl`. Below are the exact event schemas sent for each operation:

##### Row Removal in a Track/Item List (`operations: "remove"`)
Dispatches `com.applicaster.collection.remove.v1` to remove an entry from the collection:
```json
{
  "specversion": "1.0",
  "type": "com.applicaster.collection.remove.v1",
  "source": "client-app",
  "data": {
    "collectionId": "<current_feed_id>",
    "itemId": "<deleted_entry_id>"
  }
}
```

##### Row Deletion in a Collections List (`operations: "remove"`)
When viewing a list of playlists, row removal dispatches `com.applicaster.collection.delete.v1` to delete the collection entirely:
```json
{
  "specversion": "1.0",
  "type": "com.applicaster.collection.delete.v1",
  "source": "client-app",
  "data": {
    "collectionId": "<deleted_collection_id>"
  }
}
```

##### Row Reordering (`operations: "reorder"`)
Dispatches `com.applicaster.collection.reorder.v1` containing the updated array of item IDs (or from/to index pairs):
```json
{
  "specversion": "1.0",
  "type": "com.applicaster.collection.reorder.v1",
  "source": "client-app",
  "data": {
    "collectionId": "<current_feed_id>",
    "itemIds": ["track-1", "track-2", "track-3"]
  }
}
```

##### Triggering Add / Create (`operations: "add"` with `events.add`)
Clicking the add button executes `events.add`. Typically, this launches a `showTextInput` modal that dispatches `com.applicaster.collection.create.v1` upon submission:
```json
{
  "specversion": "1.0",
  "type": "com.applicaster.collection.create.v1",
  "source": "client-app",
  "data": {
    "name": "<user_input_title>",
    "itemId": "<optional_initial_track_id>"
  }
}
```

#### 5. Comprehensive JSON Examples

##### Example A: Editable Playlist Tracks (`remove,reorder` with Item-Scoped Actions)
Used for single playlist track lists (`GET /user/collections/:id?editable=true`), combining feed-level `dynamic_collection_options` with entry-level `remove_item` and `reorder_item` actions:
```json
{
  "extensions": {
    "role": "dynamic_collection",
    "dynamic_collection_options": {
      "postUrl": "https://server.com/cloud-events",
      "operations": "remove,reorder"
    }
  },
  "entry": [
    {
      "id": "song-101",
      "title": "Retro Beats",
      "extensions": {
        "entry_action": [
          {
            "button": { "alias": "remove_item" },
            "dismiss_on_action": true,
            "actions": [
              {
                "type": "sendCloudEvent",
                "options": {
                  "url": "https://server.com/cloud-events",
                  "type": "com.applicaster.collection.remove.v1",
                  "subject": "remove_item_from_collection",
                  "data": {
                    "collectionId": "playlist-1",
                    "itemId": "song-101"
                  }
                }
              },
              { "type": "refreshComponent" }
            ]
          },
          {
            "button": { "alias": "reorder_item" },
            "dismiss_on_action": false,
            "actions": [
              {
                "type": "sendCloudEvent",
                "options": {
                  "url": "https://server.com/cloud-events",
                  "type": "com.applicaster.collection.reorder.v1",
                  "subject": "reorder_item_in_collection",
                  "data": {
                    "collectionId": "playlist-1"
                  }
                }
              },
              { "type": "refreshComponent" }
            ]
          }
        ]
      }
    }
  ]
}
```

##### Example B: Editable Playlists List with Inline Creation (`add,remove,reorder`)
Used for playlist management screens (`GET /user/collections?editable=true`), allowing deletion, reordering, and inline playlist creation via a text input modal:
```json
{
  "extensions": {
    "role": "dynamic_collection",
    "dynamic_collection_options": {
      "postUrl": "https://server.com/cloud-events",
      "operations": "add,remove,reorder",
      "events": {
        "add": [
          {
            "type": "showTextInput",
            "options": {
              "headerTitle": "Create New Playlist",
              "inputLabel": "Playlist Name",
              "defaultValue": "",
              "buttonLabel": "Create",
              "actions": [
                {
                  "type": "sendCloudEvent",
                  "options": {
                    "url": "https://server.com/cloud-events",
                    "type": "com.applicaster.collection.create.v1",
                    "subject": "create_collection",
                    "data": {}
                  }
                },
                {
                  "type": "showToast",
                  "options": {
                    "message": "Playlist created."
                  }
                },
                {
                  "type": "refreshComponent"
                }
              ]
            }
          }
        ]
      }
    }
  }
}
```

##### Example C: Selector Mode with "+ Create Playlist" (`collection_selector` + `dynamic_collection_options`)
`dynamic_collection_options` can be combined with `role: "collection_selector"` so users can create a new playlist directly inside a track's "Add to Playlist" selector modal (`GET /user/collections?item_id=<id>`):
```json
{
  "extensions": {
    "role": "collection_selector",
    "behavior": {
      "select_mode": "multi",
      "current_selection": [
        "playlist-1"
      ]
    },
    "dynamic_collection_options": {
      "postUrl": "https://server.com/cloud-events",
      "operations": "add",
      "events": {
        "add": [
          {
            "type": "showTextInput",
            "options": {
              "headerTitle": "Create New Playlist",
              "inputLabel": "Playlist Name",
              "defaultValue": "",
              "buttonLabel": "Create",
              "actions": [
                {
                  "type": "sendCloudEvent",
                  "options": {
                    "url": "https://server.com/cloud-events",
                    "type": "com.applicaster.collection.create.v1",
                    "subject": "create_collection",
                    "data": {
                      "itemId": "song-123"
                    }
                  }
                },
                {
                  "type": "showToast",
                  "options": {
                    "message": "Playlist created."
                  }
                },
                {
                  "type": "refreshComponent"
                }
              ]
            }
          }
        ]
      }
    }
  }
}
```

# Preferences screen with Apply button

We will introduce ActionsApplierContext context. If it's not provided, actions are triggered on cell tap.
If context exists (i.e. we are inside PreferencesScreen and the actions array has a Delayed flag), the actions array will be submitted to the context with component ID instead of action executor (we can basically have root context implementation that applies immediately, and just override it on the stack, or use pure JS approach).
ActionsApplierContext will keep track of the submitted actions and also replace actions submitted by the component, if the component will send a new action set (so we do not accumulate actions from one component when the user changes selection multiple times).
When there are accumulated actions, the Apply button will be active.
