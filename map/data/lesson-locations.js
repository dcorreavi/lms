/* Relationship between a course lesson and a point on the Madrid map.
   The curriculum stays independent of the map: this file is the only bridge.
   Add one row per lesson that should appear on the map.

   lesson_id may be null for a planned lesson that is not in Supabase yet:
   the map then shows the place as "Coming soon" instead of linking to a player. */
window.LESSON_LOCATIONS = [
  {
    map_id: 'panaderia',
    lesson_id: '00000000-0000-4000-8000-000000001011', // A1 · Unit 0 · Lesson 1 (bakery)
    unit_position: 0,
    lesson_position: 1,
  },
  {
    map_id: 'cafe',
    lesson_id: '00000000-0000-4000-8000-000000001012', // A1 · Unit 0 · Lesson 2 (café, migration 016)
    unit_position: 0,
    lesson_position: 2,
  },
];
