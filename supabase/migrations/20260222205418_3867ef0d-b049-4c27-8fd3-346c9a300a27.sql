UPDATE calls SET 
  ai_insights = '{"budget":"AED 1.5M - AED 2M","timeline":"2 months","location":["Dubai Marina","Downtown Dubai"],"beds":"2+","baths":"2","sqft":"1,200-1,800 sqft","must_haves":["Sea Views","Covered Parking","Modern Kitchen"],"objections":["HOA fees above AED 15K/yr","Distance from Metro"],"financing_type":"Mortgage (Exploring)","price_sensitivity":"High","sentiment":"Positive","key_insight":"Serious buyer with a 2-month window. Loves waterfront lifestyle — presenting Dubai Marina options with sea views will drive fast conversion.","proximity_needs":["Near Metro","Walk to Marina Mall"],"requirements":["Sea Views","2+ Bedrooms","Modern Kitchen"]}'::jsonb,
  sentiment = 'Positive',
  summary = 'Muhammad Afnan is actively searching for a 2+ bedroom apartment in Dubai Marina or Downtown Dubai within AED 1.5M-2M. Prefers sea views, covered parking, and modern kitchen. Has a 2-month timeline and is exploring mortgage options.',
  transcript = '[Agent]: Hi Muhammad, thank you for taking my call today.
[Client]: Thank you, I have been looking at properties in Dubai Marina and I am very excited about the area.
[Agent]: That is wonderful! What features are most important to you?
[Client]: I really want sea views and covered parking. A modern kitchen is essential too. Also, I need to be close to the Metro.
[Agent]: I have some excellent listings that match perfectly. Let me send those over to you.
[Client]: That sounds great. My budget is around 1.5 to 2 million AED. I am exploring mortgage options.
[Agent]: Perfect. And what is your timeline for making a decision?
[Client]: I would like to finalize within 2 months. I am quite serious about this.
[Agent]: Excellent. I will arrange viewings for this weekend. Is morning or afternoon better?
[Client]: Morning would be ideal, around 10 AM.',
  recorded = true
WHERE id = '001054c6-fc3a-4018-8bb4-a091b406a03c';
