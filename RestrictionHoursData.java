import java.util.ArrayList;
import java.util.List;

public class RestrictionHoursData {

    public static class StoreRestriction {
        public int storeId;
        public String dayOfWeek;
        public String category;
        public int categoryCode;
        public String categoryDesc;
        public boolean hasRestrictionHour;
        public int startHour;
        public int endHour;

        public StoreRestriction(int storeId, String dayOfWeek, String category, int categoryCode, String categoryDesc, boolean hasRestrictionHour, int startHour, int endHour) {
            this.storeId = storeId;
            this.dayOfWeek = dayOfWeek;
            this.category = category;
            this.categoryCode = categoryCode;
            this.categoryDesc = categoryDesc;
            this.hasRestrictionHour = hasRestrictionHour;
            this.startHour = startHour;
            this.endHour = endHour;
        }
    }

    public static final List<StoreRestriction> STORE_RESTRICTIONS = new ArrayList<>();

    static {
        String[] days = {"Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"};
        int[] codes = {101, 102, 103, 104};
        String[] descs = {"BEER", "LIQUOR", "Single Serve Beer", "Wine"};
        int storeId = 1;
        for (int i = 0; i < 100; i++) {
            for (String day : days) {
                int idx = i % codes.length;
                STORE_RESTRICTIONS.add(new StoreRestriction(
                    storeId,
                    day,
                    "ALCOHOL",
                    codes[idx],
                    descs[idx],
                    true,
                    6,
                    12
                ));
            }
            storeId++;
        }
    }
}
