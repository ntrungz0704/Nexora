# WP-ADDR-03 — Official Vietnam Administrative Data Sources

- **Effective Date:** `2025-07-01`
- **Status:** `PENDING_VERIFIED_EXTRACTION`

## Primary Legal Sources

1. Quyết định 19/2025/QĐ-TTg: https://chinhphu.vn/?classid=1&docid=214409&pageid=27160&typegroupid=5
2. Official signed PDF: https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/7/19ttg.signed.pdf
3. 34 provinces & commune code table: https://xaydungchinhsach.chinhphu.vn/bang-danh-muc-va-ma-so-cua-34-tinh-thanh-moi-cac-don-vi-hanh-chinh-cap-xa-moi-11925070418263625.htm
4. List of 3,321 commune-level units: https://xaydungchinhsach.chinhphu.vn/danh-sach-3321-don-vi-hanh-chinh-cap-xa-tai-34-tinh-thanh-sau-sap-xep-sap-nhap-119250710102358656.htm

## Required Target Structure

- Province codes: 2-digit strings (preserve leading zeroes).
- Commune/ward/special-zone codes: 5-digit strings (preserve leading zeroes).
- Counts required for validation pass: **34** provinces, **3,321** commune-level units.
- No fabricated or partial lists permitted.
