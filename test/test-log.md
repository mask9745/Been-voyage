# Bean Voyage test log
Run: 2026-11-24 11:13:54  |  Passed: 272 / 272

| ID | What is tested | Input | Expected | Actual | Result |
|----|----------------|-------|----------|--------|--------|
| V01 | Valid customer (apostrophe and hyphen allowed) | {"firstName":"Ana","lastName":"O'Neil-Diaz","email":"ana@example.com","regionID":1} |  |  | PASS |
| V02 | Missing first name | {"firstName":"","lastName":"O'Neil-Diaz","email":"ana@example.com","regionID":1} | First name, last name and email are required. | First name, last name and email are required. | PASS |
| V03 | Digit in first name | A1 | First name must be 1-50 letters (spaces, hyphens and apostrophes are fine). | First name must be 1-50 letters (spaces, hyphens and apostrophes are fine). | PASS |
| V04 | Email without @ | nope | Please enter a valid email address, for example name@example.com. | Please enter a valid email address, for example name@example.com. | PASS |
| V05 | Email over 100 characters | 101 chars | Please enter a valid email address, for example name@example.com. | Please enter a valid email address, for example name@example.com. | PASS |
| V06 | Region not chosen (NaN) | NaN | Please choose your region. | Please choose your region. | PASS |
| V07 | Name of 51 letters (boundary) | 51 letters | First name must be 1-50 letters (spaces, hyphens and apostrophes are fine). | First name must be 1-50 letters (spaces, hyphens and apostrophes are fine). | PASS |
| V08 | Name of 50 letters (boundary) | 50 letters |  |  | PASS |
| V09 | Form is trimmed and email lower-cased | form | {"firstName":"Ana","lastName":"Diaz","email":"ana@example.com","regionID":2} | {"firstName":"Ana","lastName":"Diaz","email":"ana@example.com","regionID":2} | PASS |
| P01 | Too short | abc1 | Password must be at least 8 characters long. | Password must be at least 8 characters long. | PASS |
| P02 | No number | abcdefgh | Password must include at least one letter and one number. | Password must include at least one letter and one number. | PASS |
| P03 | No letter | 12345678 | Password must include at least one letter and one number. | Password must include at least one letter and one number. | PASS |
| P04 | Valid | Passw0rd1 |  |  | PASS |
| B01 | Valid bean | {"beanName":"Test Bean","originCountry":"Peru","pricePer250g":7.5,"stockQuantity":20,"harvestDate":"2026-05-01","isOrganic":1,"regionIDs":[1,2]} |  |  | PASS |
| B02 | Missing name | '' | Bean name, origin country and harvest date are required. | Bean name, origin country and harvest date are required. | PASS |
| B03 | Price zero | 0 | Price per 250g must be more than 0 and no more than 1000. | Price per 250g must be more than 0 and no more than 1000. | PASS |
| B04 | Price negative | -1 | Price per 250g must be more than 0 and no more than 1000. | Price per 250g must be more than 0 and no more than 1000. | PASS |
| B05 | Price 3 decimals | 7.505 | Price can have at most 2 decimal places. | Price can have at most 2 decimal places. | PASS |
| B06 | Price not a number (empty box) | null | Price per 250g must be more than 0 and no more than 1000. | Price per 250g must be more than 0 and no more than 1000. | PASS |
| B07 | Price 1000 (upper boundary) | 1000 |  |  | PASS |
| B08 | Price 1000.01 | 1000.01 | Price per 250g must be more than 0 and no more than 1000. | Price per 250g must be more than 0 and no more than 1000. | PASS |
| B09 | Stock decimal | 2.5 | Stock quantity must be a whole number from 0 to 99999. | Stock quantity must be a whole number from 0 to 99999. | PASS |
| B10 | Stock negative | -1 | Stock quantity must be a whole number from 0 to 99999. | Stock quantity must be a whole number from 0 to 99999. | PASS |
| B11 | Stock 0 (lower boundary) | 0 |  |  | PASS |
| B12 | Stock 99999 (upper boundary) | 99999 |  |  | PASS |
| B13 | Stock 100000 | 100000 | Stock quantity must be a whole number from 0 to 99999. | Stock quantity must be a whole number from 0 to 99999. | PASS |
| B14 | Date not real (30 Feb) | 2026-02-30 | Harvest date must be a real date, for example 2026-03-10. | Harvest date must be a real date, for example 2026-03-10. | PASS |
| B15 | Date in the future | 2999-01-01 | Harvest date cannot be in the future. | Harvest date cannot be in the future. | PASS |
| B16 | No regions | [] | Choose at least one region where this bean is sold. | Choose at least one region where this bean is sold. | PASS |
| B17 | Country with digit | Per1 | Origin country must be 2-60 letters. | Origin country must be 2-60 letters. | PASS |
| H01 | Hash is salt:hash and not the plain password | Passw0rd1 | true | true | PASS |
| H02 | Correct password verifies | Passw0rd1 | true | true | PASS |
| H03 | Wrong password fails | Passw0rd2 | false | false | PASS |
| H04 | Same password gives a different hash (random salt) | x2 | true | true | PASS |
| H05 | HTML is escaped (XSS) | <script> | &lt;script&gt; | &lt;script&gt; | PASS |
| C01 | Customer.fullName | Ana Diaz | Ana Diaz | Ana Diaz | PASS |
| C02 | Customer.isActive is a real Boolean | 1 | true | true | PASS |
| C03 | Customer.isAnonymised false for normal email | a@b.com | false | false | PASS |
| C04 | Customer.isAnonymised true for deleted_ email | deleted_1@anon.invalid | true | true | PASS |
| C05 | Bean.stockStatus out | 0 | out | out | PASS |
| C06 | Bean.stockStatus low (10 is the boundary) | 10 | low | low | PASS |
| C07 | Bean.stockStatus in stock | 11 | in | in | PASS |
| S01 | List returns the 6 test customers | {} | 6 | 6 | PASS |
| S02 | Filter by status closed | closed | 1 | 1 | PASS |
| S03 | Find by name text | emma | true | true | PASS |
| S04 | Filter by region gives only that region | regionID 1 | true | true | PASS |
| S05 | Register valid customer | ana@example.com | true | true | PASS |
| S06 | Duplicate email refused | ana@example.com | That email is already registered. Try logging in. | That email is already registered. Try logging in. | PASS |
| S07 | Weak password refused | abc | Password must be at least 8 characters long. | Password must be at least 8 characters long. | PASS |
| S08 | Unknown region refused | regionID 99 | Please choose one of the listed regions. | Please choose one of the listed regions. | PASS |
| S09 | Login row created with email as username | ana@example.com | ana@example.com | ana@example.com | PASS |
| S10 | Edit saves and keeps the login in step | Anna | anna@example.com | anna@example.com | PASS |
| S11 | Edit returns no error | {} | undefined | undefined | PASS |
| S12 | Edit to another customer's email refused | emma.larsen@example.com | That email is already registered to another account. | That email is already registered to another account. | PASS |
| S13 | Close customer | 7 | true | true | PASS |
| S14 | Closed customer is inactive | isActive | false | false | PASS |
| S15 | Close unknown id returns false | 9999 | false | false | PASS |
| S16 | Anonymise customer | 7 | true | true | PASS |
| S17 | Anonymised email replaced | deleted_7@anon.invalid | deleted_7@anon.invalid | deleted_7@anon.invalid | PASS |
| S18 | Anonymised customer's login removed | users row | undefined | undefined | PASS |
| T01 | List returns the 8 test beans | {} | 8 | 8 | PASS |
| T15 | Home page numbers: beans, origins, regions | stats() | {"beans":8,"origins":8,"regions":4} | {"beans":8,"origins":8,"regions":4} | PASS |
| T02 | Filter organic only | organic=yes | true | true | PASS |
| T02b | Filter out of stock only | stock=out | true | true | PASS |
| T03 | Add valid bean | Test Bean | true | true | PASS |
| T04 | Regions saved with the bean | [1,2] | [1,2] | [1,2] | PASS |
| T05 | Duplicate name+origin refused | Test Bean/Peru | A bean with that name and origin already exists. | A bean with that name and origin already exists. | PASS |
| T06 | Unknown region refused | [99] | Please choose only the listed regions. | Please choose only the listed regions. | PASS |
| T07 | Edit bean | stock 5 | undefined | undefined | PASS |
| T08 | Edit saved | stock | 5 | 5 | PASS |
| T09 | Bean with no orders is deleted | 9 | deleted | deleted | PASS |
| T10 | Deleted bean is gone | 9 | undefined | undefined | PASS |
| T11 | Bean on past orders is retired, not deleted | beanID 1 | retired | retired | PASS |
| T12 | Retired bean has zero stock | stock | 0 | 0 | PASS |
| T13 | Retired bean has no regions | regions | [] | [] | PASS |
| T14 | Remove unknown id | 9999 | null | null | PASS |
| D01 | vwCustomerList joins region name | row 1 | true | true | PASS |
| D02 | vwBeanStock labels out of stock | retired bean | Out of stock | Out of stock | PASS |
| D03 | Trigger blocks deleting a customer | DELETE customer 2 | Customers cannot be deleted. Close or anonymise the account instead. | Customers cannot be deleted. Close or anonymise the account instead. | PASS |
| D04 | Trigger blocks deleting an ordered bean | DELETE bean 2 | This bean is on past orders and cannot be deleted. Retire it instead. | This bean is on past orders and cannot be deleted. Retire it instead. | PASS |
| D05 | Foreign key blocks a customer with a missing region | regionID 99 | true | true | PASS |
| D06 | Unique email enforced by the database | emma | true | true | PASS |
| O01 | Request with nothing chosen is refused | [] | Choose at least one bean before you send your request. | Choose at least one bean before you send your request. | PASS |
| O02 | Closed customer cannot order | customer 6 | This account is closed, so it cannot place orders. | This account is closed, so it cannot place orders. | PASS |
| O03 | Quantity above the limit refused | 21 | Choose a whole number from 1 to 20 for each bean. | Choose a whole number from 1 to 20 for each bean. | PASS |
| O04 | Decimal quantity refused | 1.5 | Choose a whole number from 1 to 20 for each bean. | Choose a whole number from 1 to 20 for each bean. | PASS |
| O05 | Customer can order a bean sold in another region | Europe customer, Guatemala | true | true | PASS |
| O06 | More than the stock refused | 5 left, ask 6 | Sorry, only 5 of Guatemala Antigua in stock. | Sorry, only 5 of Guatemala Antigua in stock. | PASS |
| O07 | Unknown bean refused | 999 | One of those beans is no longer available. | One of those beans is no longer available. | PASS |
| O08 | Valid request is saved | 2 x bean 3, 1 x bean 7 | true | true | PASS |
| O09 | Request does not change stock yet | bean 3 stock | 12 | 12 | PASS |
| O10 | New order has status Requested | status | Requested | Requested | PASS |
| O11 | Total = items + region shipping | 2x65 + 88 + fee (DKK) | 248 | 248 | PASS |
| O12 | Another customer cannot cancel it | customer 2 | Order not found. | Order not found. | PASS |
| O13 | Pending count includes it | pendingCount | true | true | PASS |
| O14 | Confirm succeeds | 6 | undefined | undefined | PASS |
| O15 | Confirm reduces the stock | bean 3 | 10 | 10 | PASS |
| O16 | Order is now Confirmed | status | Confirmed | Confirmed | PASS |
| O17 | Cannot confirm twice | 6 | That order is not waiting for a decision. | That order is not waiting for a decision. | PASS |
| O18 | Cannot cancel a confirmed order | 6 | Only a request that is still waiting can be cancelled. | Only a request that is still waiting can be cancelled. | PASS |
| O19 | Reject succeeds | 7 | undefined | undefined | PASS |
| O20 | Rejected order has status Rejected and stock is unchanged | bean 3 | [10,"Rejected"] | [10,"Rejected"] | PASS |
| O21 | Owner can cancel a waiting request | 8 | {} | {} | PASS |
| O22 | Cancelled order has status Cancelled | status | Cancelled | Cancelled | PASS |
| O23 | Confirm refused when stock has dropped | needs 2, has 1 | Not enough stock of Brazil Santos to confirm order 9. | Not enough stock of Brazil Santos to confirm order 9. | PASS |
| O24 | Order stays Requested after a failed confirm | status | Requested | Requested | PASS |
| O25 | Customer's order list shows the items | forCustomer(1) | true | true | PASS |
| O26 | Confirmed order can be set to Dispatched | 6 | {} | {} | PASS |
| O27 | Dispatched cannot go back to Processing | Dispatched -> Processing | An order that is Dispatched cannot be changed to Processing. | An order that is Dispatched cannot be changed to Processing. | PASS |
| O28 | Order moves on to Delivered | status | Delivered | Delivered | PASS |
| O29 | Waiting request cannot skip confirmation | Requested -> Dispatched | An order that is Requested cannot be changed to Dispatched. | An order that is Requested cannot be changed to Dispatched. | PASS |
| P01 | Wrong current password refused | Wrong1234 | Your current password is not correct. | Your current password is not correct. | PASS |
| P02 | Weak new password refused | abc | Password must be at least 8 characters long. | Password must be at least 8 characters long. | PASS |
| P03 | Passwords must match | NewPass123 / Other123 | The new passwords do not match. | The new passwords do not match. | PASS |
| P04 | Same password refused | Customer@123 | Choose a different password from your current one. | Choose a different password from your current one. | PASS |
| P05 | Change works: new password verifies | NewPass123 | true | true | PASS |
| P06 | Admin reset works | customer 1 | {} | {} | PASS |
| P07 | Admin reset needs a strong password | short | Password must be at least 8 characters long. | Password must be at least 8 characters long. | PASS |
| P08 | Admin reset: unknown customer | 999 | Customer not found. | Customer not found. | PASS |
| P09 | Customers per region adds up | sum | 7 | 7 | PASS |
| M01 | First run applies every migration | [1,2] | ["1_baseline","2_add_notes"] | ["1_baseline","2_add_notes"] | PASS |
| M02 | Second run applies nothing | [1,2] again | [] | [] | PASS |
| M03 | Existing rows survive the upgrade | tblThing | keep me | keep me | PASS |
| M04 | New column exists | notes | true | true | PASS |
| M05 | A failing migration is refused | version 3 | Migration 3 (broken) failed and was rolled back: boom | Migration 3 (broken) failed and was rolled back: boom | PASS |
| M06 | A failing migration is rolled back completely | extra column | false | false | PASS |
| M07 | History records the applied versions only | schema_migrations | [1,2] | [1,2] | PASS |
| D01 | All details empty is fine (optional) | {} |  |  | PASS |
| D02 | Unknown roast refused | Burnt | Choose a roast level from the list. | Choose a roast level from the list. | PASS |
| D03 | Unknown bean type refused | Hybrid | Choose a bean type from the list. | Choose a bean type from the list. | PASS |
| D04 | Unknown processing refused | Fried | Choose a processing method from the list. | Choose a processing method from the list. | PASS |
| D05 | Description over 600 characters refused | 601 chars | Description can be at most 600 characters. | Description can be at most 600 characters. | PASS |
| D06 | Tasting notes over 120 characters refused | 121 chars | Tasting notes can be at most 120 characters. | Tasting notes can be at most 120 characters. | PASS |
| D07 | Image path outside assets/coffee refused | ../secret.jpg | Image path must look like assets/coffee/name.jpg (png, jpg, webp or svg). | Image path must look like assets/coffee/name.jpg (png, jpg, webp or svg). | PASS |
| D08 | Image path with a wrong file type refused | assets/coffee/a.exe | Image path must look like assets/coffee/name.jpg (png, jpg, webp or svg). | Image path must look like assets/coffee/name.jpg (png, jpg, webp or svg). | PASS |
| D09 | Good image path accepted | assets/coffee/ethiopia.jpg |  |  | PASS |
| D10 | Seeded coffee has its details | bean 1 | ["Arabica","Light","Washed"] | ["Arabica","Light","Washed"] | PASS |
| D11 | Tasting notes become a list | Floral, citrus, honey | ["Floral","citrus","honey"] | ["Floral","citrus","honey"] | PASS |
| D12 | Search finds a coffee by taste | chocolate | true | true | PASS |
| D13 | Roast filter works | Dark | ["Sumatra Mandheling","Vietnam Robusta"] | ["Sumatra Mandheling","Vietnam Robusta"] | PASS |
| D14 | Bean type filter works | Robusta | ["Vietnam Robusta"] | ["Vietnam Robusta"] | PASS |
| D15 | Origin filter works | Kenya | ["Kenya AA"] | ["Kenya AA"] | PASS |
| D16 | Search that matches nothing is empty | zzzz | 0 | 0 | PASS |
| D17 | New details are saved with a new coffee | Rwanda | ["Light","Plum, tea","Sweet and clean."] | ["Light","Plum, tea","Sweet and clean."] | PASS |
| D18 | Details can be edited and cleared | Dark / empty | ["Dark",""] | ["Dark",""] | PASS |
| D19 | Existing coffee with no details still works | plain bean |  |  | PASS |
| D20 | Missing coffee has no product page | 9999 | undefined | undefined | PASS |
| D21 | Related coffees never include the coffee itself | bean 1 | false | false | PASS |
| D22 | Related coffees: up to three | bean 1 | 3 | 3 | PASS |
| M08 | Every migration runs on an old database | 1-6 | ["1_baseline","2_product_details","3_shopping_cart","4_favourites","5_sessions","6_session_times_as_text"] | ["1_baseline","2_product_details","3_shopping_cart","4_favourites","5_sessions","6_session_times_as_text"] | PASS |
| M09 | Six new columns exist | columns | true | true | PASS |
| M10 | The old bean is untouched | Old Bean | ["Old Bean",70,null] | ["Old Bean",70,null] | PASS |
| C01 | New customer has an empty cart | emma | 0 | 0 | PASS |
| C02 | Adding nothing is refused | qty 0 | Choose at least one coffee to add to your cart. | Choose at least one coffee to add to your cart. | PASS |
| C03 | Closed customer cannot add | omar | This account is closed, so it cannot place orders. | This account is closed, so it cannot place orders. | PASS |
| C04 | Decimal quantity refused | 1.5 | Choose a whole number from 1 to 20 for each coffee. | Choose a whole number from 1 to 20 for each coffee. | PASS |
| C05 | Unknown coffee refused | 999 | That coffee is no longer available. | That coffee is no longer available. | PASS |
| C06 | More than the stock refused | bean 5 has 5 | Sorry, only 5 of Guatemala Antigua in stock. | Sorry, only 5 of Guatemala Antigua in stock. | PASS |
| C07 | A failed add saves nothing | good + bad | 0 | 0 | PASS |
| C08 | Add two coffees | bean 6 x2, bean 8 x1 | {} | {} | PASS |
| C09 | Adding the same coffee again adds up | 2 + 2 | 4 | 4 | PASS |
| C10 | Cannot go over 20 bags of one coffee | 4 + 20 | You can have at most 20 bags of Sumatra Mandheling in one order. | You can have at most 20 bags of Sumatra Mandheling in one order. | PASS |
| C11 | Bag count counts every bag | 4 + 1 | 5 | 5 | PASS |
| C12 | Totals use database prices and the region shipping fee | 4x82 + 1x58 + 30 | {"items":386,"ship":30,"total":416} | {"items":386,"ship":30,"total":416} | PASS |
| C13 | Another customer's cart is separate | noah | 0 | 0 | PASS |
| C14 | Cannot change a coffee that is not in your cart | noah bean 6 | That coffee is not in your cart. | That coffee is not in your cart. | PASS |
| C15 | Update changes the quantity | bean 6 -> 6 | 6 | 6 | PASS |
| C16 | Update over stock refused | bean 5: 3 -> 6 | Sorry, only 5 of Guatemala Antigua in stock. | Sorry, only 5 of Guatemala Antigua in stock. | PASS |
| C17 | Update to 0 removes the line | bean 8 -> 0 | [6] | [6] | PASS |
| C18 | Another customer cannot remove your coffee | noah removes 6 | true | true | PASS |
| C19 | Empty cart cannot be checked out | noah | Your cart is empty. | Your cart is empty. | PASS |
| C20 | Checkout creates an order request | emma | true | true | PASS |
| C21 | The order is Requested with the right total | 6x82 + 30 | ["Requested",522] | ["Requested",522] | PASS |
| C22 | The cart is emptied after checkout | emma | 0 | 0 | PASS |
| C23 | Checkout does not touch stock yet | bean 6 | 33 | 33 | PASS |
| C24 | Order lines saved with database prices | bean 6 | [6,82] | [6,82] | PASS |
| C25 | Cart shows a stock problem when stock drops | 5 in cart, 2 left | Only 2 left in stock. Please lower the quantity. | Only 2 left in stock. Please lower the quantity. | PASS |
| C26 | Checkout is refused while a line has a problem | bean 5 | Only 2 left in stock. Please lower the quantity. | Only 2 left in stock. Please lower the quantity. | PASS |
| C27 | A refused checkout keeps the cart | emma | 1 | 1 | PASS |
| C28 | If emptying the cart fails the order is rolled back | forced failure | [9,1,"failed"] | [9,1,"failed"] | PASS |
| F01 | Tracking: Confirmed order | Confirmed | ["done","current","todo","todo","todo"] | ["done","current","todo","todo","todo"] | PASS |
| F02 | Tracking: Delivered shows every step done | Delivered | true | true | PASS |
| F03 | Tracking: Cancelled and Rejected have no steps | Cancelled | [null,null] | [null,null] | PASS |
| F04 | Stats count all orders | emma | 9 | 9 | PASS |
| F05 | Spent ignores cancelled and rejected orders | emma | 1419 | 1419 | PASS |
| F06 | Open orders are only the unfinished ones | emma | true | true | PASS |
| F07 | Each customer sees only their own order numbers | noah | 1 | 1 | PASS |
| F08 | Saving a coffee | emma bean 6 | {"saved":true} | {"saved":true} | PASS |
| F09 | Saving again removes it | emma bean 6 | {"saved":false} | {"saved":false} | PASS |
| F10 | Favourites list holds the coffee | bean 6 | [6] | [6] | PASS |
| F11 | Favourites are private to each customer | noah | [] | [] | PASS |
| F12 | An unknown coffee cannot be saved | 999 | That coffee is not available. | That coffee is not available. | PASS |
| F13 | Saving twice never creates a duplicate row | bean 6 | 1 | 1 | PASS |
| F14 | Reorder puts the order lines in the cart | 6 bags of bean 6 | true | true | PASS |
| F15 | Reorder uses current prices | cart total | 492 | 492 | PASS |
| F16 | Reorder cannot use another customer's order | noah, emma's order | Order not found. | Order not found. | PASS |
| F17 | Reorder of an unknown order | 99999 | Order not found. | Order not found. | PASS |
| F18 | Closed customer cannot reorder | omar | This account is closed, so it cannot place orders. | This account is closed, so it cannot place orders. | PASS |
| F19 | Reorder never goes over the limits | 20 / stock | true | true | PASS |
| F20 | Out-of-stock coffees are skipped with a clear message | bean 6 at 0 | true | true | PASS |
| F21 | A coffee taken off sale leaves the favourites list | bean 6 retired | [false,"retired"] | [false,"retired"] | PASS |
| A01 | Customer counts add up | total = active + closed | true | true | PASS |
| A02 | Sales revenue = item lines + shipping, sales only | all time | [5,1400] | [5,1400] | PASS |
| A03 | Requested, Rejected and Cancelled are not sales | status list | true | true | PASS |
| A04 | Sales per region add up to the total | sum | 1400 | 1400 | PASS |
| A05 | Customers per region add up to the total | sum | 7 | 7 | PASS |
| A06 | Every order is in the status chart | sum | 11 | 11 | PASS |
| A07 | Average order = revenue / orders | avg | 280 | 280 | PASS |
| A08 | Best customers are sorted by money spent | desc | true | true | PASS |
| A09 | Stock bags = sum of stock of beans on sale | bags | 180 | 180 | PASS |
| A10 | Stock by origin adds up to the bag total | sum | 180 | 180 | PASS |
| A11 | Restock list only has 10 bags or fewer, lowest first | list | true | true | PASS |
| A12 | Low + out counts match the restock rule | counts | 2 | 2 | PASS |
| A13 | Best sellers are sorted by bags sold | desc | true | true | PASS |
| A14 | Bar chart: biggest value is a full bar, text is escaped | <b> | [true,false] | [true,false] | PASS |
| G01 | One origin entry per country that has coffee for sale | origins | ["Brazil","Colombia","Costa Rica","Guatemala","Kenya","Rwanda","Vietnam"] | ["Brazil","Colombia","Costa Rica","Guatemala","Kenya","Rwanda","Vietnam"] | PASS |
| G02 | Every coffee for sale is listed under its origin | count | 7 | 7 | PASS |
| G03 | Cheapest price is the lowest in that origin | Kenya | 92 | 92 | PASS |
| G04 | Unknown origin has no page | Nowhere | undefined | undefined | PASS |
| G05 | Every origin with coffee has guide text (or the general text) | guide | true | true | PASS |
| G06 | Guide text exists for the demo countries | 8 | true | true | PASS |
| G07 | Finder with no choice returns nothing | {} | [] | [] | PASS |
| G08 | Fruity finds exactly the coffees whose notes have a fruity word | fruity | ["Colombia Supremo","Costa Rica Tarrazu","Guatemala Antigua","Kenya AA"] | ["Colombia Supremo","Costa Rica Tarrazu","Guatemala Antigua","Kenya AA"] | PASS |
| G09 | Fruity never returns a coffee with no fruity word | all | true | true | PASS |
| G10 | Dark roast only returns dark coffees | Dark | true | true | PASS |
| G11 | Every result explains why it matched | reasons | true | true | PASS |
| G12 | Results are sorted by score | desc | true | true | PASS |
| G13 | Organic only returns organic coffees | organic | true | true | PASS |
| G14 | A wrong flavour or roast is ignored | zzz | [] | [] | PASS |
| G15 | Chocolate and nuts matches cocoa, chocolate and nut notes | chocolate | true | true | PASS |
| G16 | Brewing method alone suggests coffees that suit it | moka | true | true | PASS |
| G17 | Dose = water / ratio, one decimal | 300 ml, 1:16 | {"water":300,"coffee":18.8} | {"water":300,"coffee":18.8} | PASS |
| G18 | Dose refuses too little water | 19 | Choose between 20 and 2000 ml of water. | Choose between 20 and 2000 ml of water. | PASS |
| G19 | Dose refuses too much water and decimals | 5000 / 250.5 | [true,true] | [true,true] | PASS |
| G20 | Every brewing method has steps, a ratio and a default amount that is allowed | methods | true | true | PASS |
| G21 | Unknown method is undefined | hack | undefined | undefined | PASS |
| G22 | Coffees for a method match its roasts | espresso | true | true | PASS |
| G23 | Four flavour families | list | 4 | 4 | PASS |
| Q01 | Token is 64 hex characters | token | true | true | PASS |
| Q02 | The database never holds the token itself | token | [0,1] | [0,1] | PASS |
| Q03 | A valid token gives the user | user 1 | 1 | 1 | PASS |
| Q04 | Unknown or malformed tokens give nothing | x / empty / wrong | [null,null,null] | [null,null,null] | PASS |
| Q05 | A session ends after 7 days | day 8 | undefined | undefined | PASS |
| Q06 | An expired session is removed from the database | row | 0 | 0 | PASS |
| Q07 | Using a session extends it (still valid on day 9) | sliding | 1 | 1 | PASS |
| Q08 | Logout removes the session | deleted | undefined | undefined | PASS |
| Q09 | Password change keeps this device, ends the others | keep a | [2,null] | [2,null] | PASS |
| Q10 | Ending a customer's sessions works | customer | undefined | undefined | PASS |
| Q11b | Session times are stored as ISO text | row | true | true | PASS |
| Q11 | Old sessions are cleaned up | count | 0 | 0 | PASS |
| Q12 | New token is valid and different each time | tokens | [true,true] | [true,true] | PASS |
| Q13 | Matching tokens pass, others fail | pairs | [true,false,false,false] | [true,false,false,false] | PASS |
| Q14 | Token goes into every POST form, not GET forms | 3 forms | [2,0] | [2,0] | PASS |
| Q15 | No token means the page is left alone |  | <form method="POST" action="/x"><b>x</b></form><form method="GET" action="/y"></form><FORM class="a" method="POST"> | <form method="POST" action="/x"><b>x</b></form><form method="GET" action="/y"></form><FORM class="a" method="POST"> | PASS |
| Q16 | Origin rules | none / same / other / null | [true,true,false,false] | [true,true,false,false] | PASS |
| Q17 | getCookie matches the exact name | session / csrf / none | ["good","abc=d",""] | ["good","abc=d",""] | PASS |
| Q18 | Secure flag only over https | http / https | [false,true] | [false,true] | PASS |
| Q19 | Session cookie is HttpOnly, SameSite=Lax and lasts 7 days | flags | true | true | PASS |
| Q20 | Clearing a cookie sets Max-Age=0 | clear | true | true | PASS |
| Q21 | Four wrong passwords do not block | 4 | false | false | PASS |
| Q22 | The fifth wrong password blocks the name | 5 | [true,false] | [true,false] | PASS |
| Q23 | The block ends after 10 minutes | 10 min | false | false | PASS |
| Q24 | A correct login clears the count | reset | 0 | 0 | PASS |
| Q25 | Page 1 has 10 items | 25 items | [10,3,1,10] | [10,3,1,10] | PASS |
| Q26 | Last page has the rest | page 3 | [[21,22,23,24,25],21,25] | [[21,22,23,24,25],21,25] | PASS |
| Q27 | Bad pages become a real page | 99 / 0 / -2 / abc / empty / null | [3,1,1,1,1,1] | [3,1,1,1,1,1] | PASS |
| Q28 | An empty list has one empty page | [] | {"items":[],"page":1,"pages":1,"from":0,"to":0} | {"items":[],"page":1,"pages":1,"from":0,"to":0} | PASS |
| Q29 | One page shows no pager | 1 page |  |  | PASS |
| Q30 | Pager keeps filters, escapes them and marks the current page | links | [true,true,true,false] | [true,true,true,false] | PASS |
| Q31 | Pager link to page 1 has no page number | page=1 | true | true | PASS |
| Q32 | Backup file is a real database copy | size | true | true | PASS |
| Q33 | Only the newest backups are kept | KEEP | [10,true,false] | [10,true,false] | PASS |