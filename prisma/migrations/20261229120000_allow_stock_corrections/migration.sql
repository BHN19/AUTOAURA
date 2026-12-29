-- Stock corrections (set exact count) can lower a count, so a logged change may be negative.
ALTER TABLE "StockAdjustment" DROP CONSTRAINT "StockAdjustment_added_positive";
ALTER TABLE "StockAdjustment" ADD CONSTRAINT "StockAdjustment_added_nonzero" CHECK ("added" <> 0);
