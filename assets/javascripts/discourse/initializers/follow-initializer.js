import { withPluginApi } from "discourse/lib/plugin-api";
import { userPath } from "discourse/lib/url";
import I18n, { i18n } from "discourse-i18n";

export default {
  name: "follow-plugin-initializer",
  initialize(/*container*/) {
    withPluginApi((api) => {
      api.registerValueTransformer(
        "user-profile-sidebar-stats",
        ({ value, context: { user } }) => {
          if (
            !api.container.lookup("service:site-settings")
              .follow_show_statistics_on_profile
          ) {
            return value;
          }

          const stats = [
            ["following", user.total_following],
            ["followers", user.total_followers],
          ]
            .filter(([, total]) => total)
            .map(([key, total]) => ({
              key,
              label: i18n(`user.${key}.label`),
              value: I18n.toNumber(total, { precision: 0 }),
            }));

          return [...value, ...stats];
        }
      );

      const currentUser = api.getCurrentUser();
      if (!currentUser) {
        return;
      }
      api.replaceIcon(
        "notification.following",
        "discourse-follow-new-follower"
      );
      api.replaceIcon(
        "notification.following_created_topic",
        "discourse-follow-new-topic"
      );
      api.replaceIcon(
        "notification.following_replied",
        "discourse-follow-new-reply"
      );

      if (api.registerNotificationTypeRenderer) {
        api.registerNotificationTypeRenderer(
          "following",
          (NotificationTypeBase) => {
            return class extends NotificationTypeBase {
              get linkTitle() {
                return i18n("notifications.titles.following");
              }

              get linkHref() {
                return userPath(this.notification.data.display_username);
              }

              get icon() {
                return "discourse-follow-new-follower";
              }

              get label() {
                return this.notification.data.display_username;
              }

              get description() {
                return i18n("notifications.following_description", {});
              }
            };
          }
        );
      }

      api.addSaveableCustomFields("notifications");
    });
  },
};
