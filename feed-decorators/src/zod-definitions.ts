import { z } from 'zod';

export const PreferenceEditorOptionsSchema = z.object({
  key: z.string(),
  scope: z.enum(['local', 'session', 'screen']),
  select_mode: z.enum(['single', 'multi']),
  max_items: z.number().optional(),
  current_value: z.union([z.string(), z.array(z.string())]).optional(),
  initial_value: z.union([z.string(), z.array(z.string())]).optional(),
});
export type PreferenceEditorOptions = z.infer<
  typeof PreferenceEditorOptionsSchema
>;

export const BehaviorSchema = z.object({
  select_mode: z.enum(['single', 'multi']),
  current_selection: z.union([z.string(), z.array(z.string())]),
});
export type Behavior = z.infer<typeof BehaviorSchema>;

// ==========================================
// Action Schemas & Types
// ==========================================

export const OpenBottomSheetModalPresentationSchema = z.object({
  type: z.string(),
  style_variant: z.string().optional(),
});
export type OpenBottomSheetModalPresentation = z.infer<
  typeof OpenBottomSheetModalPresentationSchema
>;

export const OpenBottomSheetHeaderSchema = z.object({
  title: z.string().optional(),
  subtitle: z.string().optional(),
});
export type OpenBottomSheetHeader = z.infer<typeof OpenBottomSheetHeaderSchema>;

export const OpenBottomSheetContentSchema = z.object({
  title: z.string().optional(),
  itemsUrl: z.string().min(1),
  items: z.array(z.any()).optional(),
});
export type OpenBottomSheetContent = z.infer<
  typeof OpenBottomSheetContentSchema
>;

export const OpenBottomSheetActionOptionsSchema = z.object({
  modal_presentation: OpenBottomSheetModalPresentationSchema.optional(),
  header: OpenBottomSheetHeaderSchema.optional(),
  content: OpenBottomSheetContentSchema,
});
export type OpenBottomSheetActionOptions = z.infer<
  typeof OpenBottomSheetActionOptionsSchema
>;

export const OpenBottomSheetActionSchema = z.object({
  type: z.literal('openBottomSheet'),
  options: OpenBottomSheetActionOptionsSchema,
});
export type OpenBottomSheetAction = z.infer<typeof OpenBottomSheetActionSchema>;

export const SendCloudEventActionOptionsSchema = z.object({
  url: z.string().min(1),
  type: z.string().optional(),
  subject: z.string().optional(),
  data: z.any().optional(),
  inflateData: z.boolean().optional(),
});
export type SendCloudEventActionOptions = z.infer<
  typeof SendCloudEventActionOptionsSchema
>;

export const SendCloudEventActionSchema = z.object({
  type: z.literal('sendCloudEvent'),
  options: SendCloudEventActionOptionsSchema,
});
export type SendCloudEventAction = z.infer<typeof SendCloudEventActionSchema>;

export const ShowTextInputActionOptionsSchema = z.object({
  headerTitle: z.string().optional(),
  inputLabel: z.string().optional(),
  defaultValue: z.string().optional(),
  buttonLabel: z.string().optional(),
  actions: z.array(
    z.object({
      type: z.string(),
      options: z.record(z.string(), z.any()).optional(),
    }),
  ),
});
export type ShowTextInputActionOptions = z.infer<
  typeof ShowTextInputActionOptionsSchema
>;

export const ShowTextInputActionSchema = z.object({
  type: z.literal('showTextInput'),
  options: ShowTextInputActionOptionsSchema,
});
export type ShowTextInputAction = z.infer<typeof ShowTextInputActionSchema>;

export const ConfirmDialogActionOptionsSchema = z.object({
  message: z.string(),
  title: z.string().optional(),
  okButtonText: z.string().optional(),
  cancelButtonText: z.string().optional(),
});
export type ConfirmDialogActionOptions = z.infer<
  typeof ConfirmDialogActionOptionsSchema
>;

export const ConfirmDialogActionSchema = z.object({
  type: z.literal('confirmDialog'),
  options: ConfirmDialogActionOptionsSchema,
});
export type ConfirmDialogAction = z.infer<typeof ConfirmDialogActionSchema>;

export const ShowAlertActionOptionsSchema = z.object({
  title: z.string(),
  message: z.string().optional(),
  okButtonText: z.string().optional(),
});
export type ShowAlertActionOptions = z.infer<
  typeof ShowAlertActionOptionsSchema
>;

export const ShowAlertActionSchema = z.object({
  type: z.literal('showAlert'),
  options: ShowAlertActionOptionsSchema,
});
export type ShowAlertAction = z.infer<typeof ShowAlertActionSchema>;

export const ToggleStorageFlagActionOptionsSchema = z
  .object({
    key: z.string().min(1),
    max_items: z.number().optional(),
    selector: z.string().min(1).optional(),
    tag: z.string().min(1).optional(),
  })
  .refine(
    (data) => {
      if (data.tag && data.selector) return false;
      return true;
    },
    {
      message: "Only one of 'tag' or 'selector' may be present.",
      path: ['tag', 'selector'],
    },
  );
export type ToggleStorageFlagActionOptions = z.infer<
  typeof ToggleStorageFlagActionOptionsSchema
>;

export const ToggleStorageFlagActionSchema = z.object({
  type: z.enum([
    'localStorageToggleFlag',
    'sessionStorageToggleFlag',
    'screenToggleFlag',
  ]),
  options: ToggleStorageFlagActionOptionsSchema,
});
export type ToggleStorageFlagAction = z.infer<
  typeof ToggleStorageFlagActionSchema
>;

export const LocalStorageSetActionOptionsSchema = z.object({
  content: z.record(z.string(), z.record(z.string(), z.any())),
});
export type LocalStorageSetActionOptions = z.infer<
  typeof LocalStorageSetActionOptionsSchema
>;

export const LocalStorageSetActionSchema = z.object({
  type: z.literal('localStorageSet'),
  options: LocalStorageSetActionOptionsSchema,
});
export type LocalStorageSetAction = z.infer<typeof LocalStorageSetActionSchema>;

export const SessionStorageSetActionOptionsSchema = z.object({
  content: z.record(z.string(), z.record(z.string(), z.any())),
});
export type SessionStorageSetActionOptions = z.infer<
  typeof SessionStorageSetActionOptionsSchema
>;

export const SessionStorageSetActionSchema = z.object({
  type: z.literal('sessionStorageSet'),
  options: SessionStorageSetActionOptionsSchema,
});
export type SessionStorageSetAction = z.infer<
  typeof SessionStorageSetActionSchema
>;

export const ScreenSetVariableActionOptionsSchema = z.object({
  key: z.string(),
  value: z.any(),
});
export type ScreenSetVariableActionOptions = z.infer<
  typeof ScreenSetVariableActionOptionsSchema
>;

export const ScreenSetVariableActionSchema = z.object({
  type: z.literal('screenSetVariable'),
  options: ScreenSetVariableActionOptionsSchema,
});
export type ScreenSetVariableAction = z.infer<
  typeof ScreenSetVariableActionSchema
>;

export const AppRestartActionSchema = z.object({
  type: z.literal('appRestart'),
  options: z.object({}).optional(),
});
export type AppRestartAction = z.infer<typeof AppRestartActionSchema>;

export const SwitchLayoutActionOptionsSchema = z.object({
  layoutId: z.string().min(1),
});
export type SwitchLayoutActionOptions = z.infer<
  typeof SwitchLayoutActionOptionsSchema
>;

export const SwitchLayoutActionSchema = z.object({
  type: z.literal('switchLayout'),
  options: SwitchLayoutActionOptionsSchema,
});
export type SwitchLayoutAction = z.infer<typeof SwitchLayoutActionSchema>;

export const NavigateToScreenActionOptionsSchema = z.object({
  typeMapping: z.string().min(1),
  /** `push` adds to the history, `replace` swaps the current screen. */
  navigationAction: z.enum(['push', 'replace']).optional(),
  /**
   * The entry to navigate with. Given one, the client opens that entry on the
   * screen the type maps to, which is what lets a cell run a chain and still
   * end up where a plain cell would have gone.
   */
  entry: z.record(z.string(), z.any()).optional(),
});
export type NavigateToScreenActionOptions = z.infer<
  typeof NavigateToScreenActionOptionsSchema
>;

export const NavigateToScreenActionSchema = z.object({
  type: z.literal('navigateToScreen'),
  options: NavigateToScreenActionOptionsSchema,
});
export type NavigateToScreenAction = z.infer<
  typeof NavigateToScreenActionSchema
>;

export const PinCodeActionOptionsSchema = z.object({
  /** Content type of the parent lock screen the action presents. */
  typeMapping: z.string().min(1),
  flow: z.enum(['verify-pin', 'verify', 'set-pin', 'change-pin', 'reset-pin']),
  navigationAction: z.enum(['push', 'replace']).optional(),
  /**
   * Merged into the PIN event's `data`, which is how a PIN belongs to a
   * profile rather than to the account as a whole.
   */
  cloudEventPayload: z.record(z.string(), z.any()).optional(),
  /**
   * What the parent lock screen asks for, in place of the string configured
   * for the whole app — the only way a prompt can name the profile whose code
   * is wanted. Needs the plugin change in Zapp-Frameworks #2857.
   */
  promptText: z.string().min(1).optional(),
  /**
   * The way off the screen for someone who does not have the code: a label,
   * and what pressing it should do. Needs Zapp-Frameworks #2858.
   */
  forgotText: z.string().min(1).optional(),
  forgotActions: z.array(z.any()).min(1).optional(),
});
export type PinCodeActionOptions = z.infer<typeof PinCodeActionOptionsSchema>;

export const PinCodeActionSchema = z.object({
  type: z.literal('pinCode'),
  options: PinCodeActionOptionsSchema,
});
export type PinCodeAction = z.infer<typeof PinCodeActionSchema>;

export const SetUILanguageActionOptionsSchema = z.object({
  languageCode: z.string().min(1),
  noConfirmation: z.boolean().optional(),
});
export type SetUILanguageActionOptions = z.infer<
  typeof SetUILanguageActionOptionsSchema
>;

export const SetUILanguageActionSchema = z.object({
  type: z.literal('setUILanguage'),
  options: SetUILanguageActionOptionsSchema,
});
export type SetUILanguageAction = z.infer<typeof SetUILanguageActionSchema>;

export const CompleteFTUEActionSchema = z.object({
  type: z.literal('completeFTUE'),
  options: z.object({}).optional(),
});
export type CompleteFTUEAction = z.infer<typeof CompleteFTUEActionSchema>;

export const CompleteHookActionOptionsSchema = z
  .object({
    success: z.boolean().optional(),
    errorMessage: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.success === true) {
        return data.errorMessage === undefined;
      }
      return true;
    },
    {
      message: 'If success is true, errorMessage must not be present.',
      path: ['errorMessage'],
    },
  );
export type CompleteHookActionOptions = z.infer<
  typeof CompleteHookActionOptionsSchema
>;

export const CompleteHookActionSchema = z.object({
  type: z.literal('completeHook'),
  options: CompleteHookActionOptionsSchema.optional(),
});
export type CompleteHookAction = z.infer<typeof CompleteHookActionSchema>;

export const RefreshComponentActionSchema = z.object({
  type: z.literal('refreshComponent'),
  options: z
    .object({
      componentId: z.string().optional(),
    })
    .optional(),
});
export const AddToQueueActionOptionsSchema = z
  .object({
    position: z.enum(['top', 'bottom']).optional(),
    startPlayback: z.boolean().optional(),
  })
  .optional();
export type AddToQueueActionOptions = z.infer<
  typeof AddToQueueActionOptionsSchema
>;

export const AddToQueueActionSchema = z.object({
  type: z.literal('addToQueue'),
  options: AddToQueueActionOptionsSchema,
});
export type AddToQueueAction = z.infer<typeof AddToQueueActionSchema>;

export const AddAllToQueueActionOptionsSchema = z.object({
  url: z.string().min(1).optional(),
  target: z.enum(['manual', 'auto']).optional(),
  position: z.enum(['top', 'bottom']).optional(),
  startPlayback: z.boolean().optional(),
});
export type AddAllToQueueActionOptions = z.infer<
  typeof AddAllToQueueActionOptionsSchema
>;

export const AddAllToQueueActionSchema = z.object({
  type: z.literal('addAllToQueue'),
  options: AddAllToQueueActionOptionsSchema,
});
export type AddAllToQueueAction = z.infer<typeof AddAllToQueueActionSchema>;


export const ShowToastStyleSchema = z.object({
  backgroundColor: z.string().optional(),
  color: z.string().optional(),
  fontFamily: z.string().optional(),
  fontSize: z.number().optional(),
  lineHeight: z.number().optional(),
  letterSpacing: z.number().optional(),
});
export type ShowToastStyle = z.infer<typeof ShowToastStyleSchema>;

export const ShowToastActionOptionsSchema = z.object({
  message: z.string().min(1),
  id: z.string().optional(),
  extraMessage: z.string().optional(),
  style: ShowToastStyleSchema.optional(),
  timeout: z.number().optional(),
});
export type ShowToastActionOptions = z.infer<
  typeof ShowToastActionOptionsSchema
>;

export const ShowToastActionSchema = z.object({
  type: z.literal('showToast'),
  options: ShowToastActionOptionsSchema,
});
export type ShowToastAction = z.infer<typeof ShowToastActionSchema>;

export const ZappActionSchema = z.union([
  OpenBottomSheetActionSchema,
  SendCloudEventActionSchema,
  ShowTextInputActionSchema,
  ConfirmDialogActionSchema,
  ShowAlertActionSchema,
  ToggleStorageFlagActionSchema,
  LocalStorageSetActionSchema,
  SessionStorageSetActionSchema,
  ScreenSetVariableActionSchema,
  AppRestartActionSchema,
  SwitchLayoutActionSchema,
  NavigateToScreenActionSchema,
  SetUILanguageActionSchema,
  CompleteFTUEActionSchema,
  CompleteHookActionSchema,
  RefreshComponentActionSchema,
  AddToQueueActionSchema,
  AddAllToQueueActionSchema,
  ShowToastActionSchema,
]);
export type ZappAction = z.infer<typeof ZappActionSchema>;

export const EntryActionButtonSchema = z.object({
  title: z.string().optional(),
  label: z.string().optional(),
  alias: z.string().optional(),
  iconURL: z.string().optional(),
  plugin_id: z.string().optional(),
});
export type EntryActionButton = z.infer<typeof EntryActionButtonSchema>;

export const EntryActionSchema = z.object({
  id: z.string().optional(),
  alias: z.string().optional(),
  action_key: z.string().min(1).optional(),
  target_only: z.boolean().optional(),
  button: EntryActionButtonSchema.optional(),
  dismiss_on_action: z.boolean().optional(),
  actions: z.array(ZappActionSchema).optional(),
});
export type EntryAction = z.infer<typeof EntryActionSchema>;

export const TapActionsSchema = z.object({
  actions: z.array(ZappActionSchema),
});
export type TapActions = z.infer<typeof TapActionsSchema>;

// ==========================================
// Entry and Feed Schemas & Types
// ==========================================

export const ZappEntrySchema = z.object({
  id: z.string().optional(),
  type: z.any().optional(),
  extensions: z.record(z.string(), z.any()).optional(),
});

// Allow extensions to be either:
// 1. { role, preference_editor_options } (client will add behavior)
// 2. { preference_editor_options, behavior, role? } (pre-inflated)
const ExtensionsWithRole = z.object({
  role: z.string(),
  preference_editor_options: PreferenceEditorOptionsSchema,
});
const ExtensionsWithBehavior = z.object({
  role: z.string().optional(),
  preference_editor_options: PreferenceEditorOptionsSchema,
  behavior: BehaviorSchema,
});

export const ZappFeedSchema = z.object({
  id: z.string().optional(),
  title: z.string().optional(),
  extensions: ExtensionsWithRole.or(ExtensionsWithBehavior),
  entry: z.array(ZappEntrySchema).optional(),
});

export function validatePreferenceEditorOptions(payload: any): boolean {
  return PreferenceEditorOptionsSchema.safeParse(payload).success;
}

export function validateBehavior(payload: any): boolean {
  return BehaviorSchema.safeParse(payload).success;
}

export function validateZappFeed(payload: any): boolean {
  return ZappFeedSchema.safeParse(payload).success;
}

export function validateZappAction(payload: any): boolean {
  return ZappActionSchema.safeParse(payload).success;
}
