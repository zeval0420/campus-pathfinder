/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  data.js — Campus Graph Data & Location Mapping
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 *  This file serves as the database and foundation for the Campus Navigator.
 *  It defines the entire mathematical model of the campus.
 * 
 *  1. GRAPH CONSTRUCTION:
 *     The campus map is modeled as a mathematical graph consisting of Nodes and Edges.
 *     - BUILDINGS (Array): Represent the primary, clickable locations on the map 
 *                          that act as Start/End points. Each object contains an 'id', 
 *                          a human-readable 'label' for the UI, and 'x'/'y' percentage coordinates.
 *     - INTERSECTIONS (Array): Represent invisible waypoint nodes that connect pathways. 
 *                              These allow the paths to route cleanly around corners and follow roads.
 * 
 *  2. EDGE WEIGHTS:
 *     - EDGES (Array): Define the connections between any two nodes (Building to Intersection, 
 *                      Intersection to Intersection, etc.).
 *     - 'weight': The 'weight' property represents the distance or traversal cost between 
 *                 two connected nodes. In this application, weights are defined in terms 
 *                 of approximate "steps". The pathfinding algorithms evaluate these weights 
 *                 to mathematically calculate the shortest and most efficient route.
 * 
 *  3. ROOM AND OFFICE MAPPING:
 *     - campusData (Object): A structured dictionary mapping parent Buildings to their 
 *                            internal floors, rooms, and offices. 
 *     - This data structure powers the search functionality, allowing a user to search 
 *       for a specific room (e.g., "Registrar's Office") and automatically resolve its 
 *       parent building ("Administration Building") to place the map marker accurately.
 * ═══════════════════════════════════════════════════════════════════════════
 */

const BUILDINGS = [
    {
        "id": "b1",
        "label": "Gate 1",
        "x": 58.8,
        "y": 20.73
    },
    {
        "id": "b2",
        "label": "Guard House",
        "x": 60.08,
        "y": 23.37
    },
    {
        "id": "b3",
        "label": "Vermiculture",
        "x": 11.98,
        "y": 34.16
    },
    {
        "id": "b4",
        "label": "Community Center 1",
        "x": 76.5,
        "y": 35.72
    },
    {
        "id": "b5",
        "label": "Academic Building 1 (ASTB)",
        "x": 40.12,
        "y": 41.07
    },
    {
        "id": "b6",
        "label": "Community Center 2",
        "x": 88.81,
        "y": 48.38
    },
    {
        "id": "b7",
        "label": "Academic Building 2",
        "x": 40.12,
        "y": 45.52
    },
    {
        "id": "b8",
        "label": "Canteen",
        "x": 43.97,
        "y": 54.05
    },
    {
        "id": "b9",
        "label": "Food Laboratory",
        "x": 44.94,
        "y": 57.95
    },
    {
        "id": "b10",
        "label": "Academic Building 3",
        "x": 39.72,
        "y": 51.08
    },
    {
        "id": "b11",
        "label": "Multipurpose Gymnasium",
        "x": 56.67,
        "y": 59.54
    },
    {
        "id": "b12",
        "label": "Greenhouse 2",
        "x": 13.49,
        "y": 38.82
    },
    {
        "id": "b13",
        "label": "Faculty and Staff Housing",
        "x": 73.75,
        "y": 66.9
    },
    {
        "id": "b14",
        "label": "Grandstand",
        "x": 55.24,
        "y": 67.96
    },
    {
        "id": "b15",
        "label": "Track Oval",
        "x": 62.83,
        "y": 68.78
    },
    {
        "id": "greenhouse_1_6189",
        "label": "Greenhouse 1",
        "x": 62.54,
        "y": 25.11
    },
    {
        "id": "guest_house_4486",
        "label": "Guest House",
        "x": 66.27,
        "y": 67.18
    },
    {
        "id": "sports_complex_1299",
        "label": "Sports Complex",
        "x": 72.96,
        "y": 58.49
    },
    {
        "id": "administrative_building_6534",
        "label": "Administration Building",
        "x": 56.43,
        "y": 45.57
    },
    {
        "id": "boys_dormitory_1723",
        "label": "Boys Dormitory",
        "x": 72.76,
        "y": 43.99
    },
    {
        "id": "girls_dormitory_1323",
        "label": "Girls Dormitory",
        "x": 72.76,
        "y": 51.71
    },
    {
        "id": "multipurpose_building_2682",
        "label": "Multipurpose Building",
        "x": 77.09,
        "y": 56.23
    },
    {
        "id": "covered_parking_7104",
        "label": "Covered Parking",
        "x": 72.94,
        "y": 56.07
    },
    {
        "id": "motorpool_419",
        "label": "Motorpool",
        "x": 23.21,
        "y": 33.91
    },
    {
        "id": "waste_management_facility_9175",
        "label": "Waste Management Facility",
        "x": 28.12,
        "y": 32.17
    },
    {
        "id": "power_house_8361",
        "label": "Power House",
        "x": 30.38,
        "y": 33.08
    },
    {
        "id": "b16",
        "label": "Gate 3",
        "x": 46.4,
        "y": 65.4
    },
    {
        "id": "b17",
        "label": "Open Court (Plaza)",
        "x": 56.4,
        "y": 50.2
    }
];

const INTERSECTIONS = [
    {
        "id": "i1",
        "x": 56.86,
        "y": 25.78
    },
    {
        "id": "i2",
        "x": 61.48,
        "y": 27.27
    },
    {
        "id": "i3",
        "x": 40.44,
        "y": 32.06
    },
    {
        "id": "i4",
        "x": 29.19,
        "y": 51.19
    },
    {
        "id": "i5",
        "x": 32.15,
        "y": 45.24
    },
    {
        "id": "i6",
        "x": 65.56,
        "y": 47.1
    },
    {
        "id": "i7",
        "x": 41.63,
        "y": 59.13
    },
    {
        "id": "i8",
        "x": 48.07,
        "y": 62.59
    },
    {
        "id": "i9",
        "x": 51.56,
        "y": 65.41
    },
    {
        "id": "i10",
        "x": 45.7,
        "y": 61.06
    },
    {
        "id": "i11",
        "x": 54.22,
        "y": 24.62
    },
    {
        "id": "i12",
        "x": 31.26,
        "y": 34.66
    },
    {
        "id": "i13",
        "x": 29.78,
        "y": 35.08
    },
    {
        "id": "i14",
        "x": 23.93,
        "y": 36.75
    },
    {
        "id": "i15",
        "x": 24.15,
        "y": 40.73
    },
    {
        "id": "i16",
        "x": 25.04,
        "y": 45.29
    },
    {
        "id": "i17",
        "x": 30.37,
        "y": 40.89
    },
    {
        "id": "i18",
        "x": 36.81,
        "y": 56.47
    },
    {
        "id": "i19",
        "x": 39.33,
        "y": 54
    },
    {
        "id": "i20",
        "x": 42.89,
        "y": 57.56
    },
    {
        "id": "i21",
        "x": 32.22,
        "y": 51.12
    },
    {
        "id": "i22",
        "x": 47.93,
        "y": 39.18
    },
    {
        "id": "i23",
        "x": 48,
        "y": 41.07
    },
    {
        "id": "i24",
        "x": 48.15,
        "y": 43.95
    },
    {
        "id": "i25",
        "x": 48.07,
        "y": 45.57
    },
    {
        "id": "i26",
        "x": 48.15,
        "y": 47.04
    },
    {
        "id": "i27",
        "x": 56.3,
        "y": 54.16
    },
    {
        "id": "i28",
        "x": 48,
        "y": 51.23
    },
    {
        "id": "i29",
        "x": 48.15,
        "y": 53.95
    },
    {
        "id": "i30",
        "x": 48,
        "y": 56.83
    },
    {
        "id": "i31",
        "x": 51.56,
        "y": 56.94
    },
    {
        "id": "i32",
        "x": 56.74,
        "y": 56.99
    },
    {
        "id": "i33",
        "x": 61.63,
        "y": 56.88
    },
    {
        "id": "i34",
        "x": 64.52,
        "y": 56.88
    },
    {
        "id": "i35",
        "x": 61.7,
        "y": 62.28
    },
    {
        "id": "i36",
        "x": 56.74,
        "y": 62.44
    },
    {
        "id": "i37",
        "x": 51.63,
        "y": 62.28
    },
    {
        "id": "i38",
        "x": 55.04,
        "y": 65.32
    },
    {
        "id": "i39",
        "x": 64.37,
        "y": 65.21
    },
    {
        "id": "i40",
        "x": 73.85,
        "y": 64.84
    },
    {
        "id": "i41",
        "x": 72.89,
        "y": 56.94
    },
    {
        "id": "i42",
        "x": 72.89,
        "y": 54.11
    },
    {
        "id": "i43",
        "x": 76.96,
        "y": 53.64
    },
    {
        "id": "i44",
        "x": 65.48,
        "y": 44.18
    },
    {
        "id": "i45",
        "x": 85.78,
        "y": 48.45
    },
    {
        "id": "i46",
        "x": 83.78,
        "y": 44.05
    },
    {
        "id": "i47",
        "x": 72.81,
        "y": 39.34
    },
    {
        "id": "i48",
        "x": 77.04,
        "y": 39.39
    },
    {
        "id": "i49",
        "x": 74.74,
        "y": 36.98
    },
    {
        "id": "i50",
        "x": 60.67,
        "y": 39.24
    },
    {
        "id": "i51",
        "x": 56.15,
        "y": 42.17
    },
    {
        "id": "i52",
        "x": 56.44,
        "y": 44
    },
    {
        "id": "i53",
        "x": 52.96,
        "y": 39.24
    },
    {
        "id": "i54",
        "x": 56.89,
        "y": 36.36
    },
    {
        "id": "i55",
        "x": 50.44,
        "y": 39.03
    },
    {
        "id": "i56",
        "x": 54.07,
        "y": 35.31
    },
    {
        "id": "i57",
        "x": 54.15,
        "y": 29.41
    },
    {
        "id": "i58",
        "x": 64.37,
        "y": 62.33
    },
    {
        "id": "i59",
        "x": 43.19,
        "y": 25.5
    },
    {
        "id": "i60",
        "x": 51.41,
        "y": 23.36
    },
    {
        "id": "i61",
        "x": 44.15,
        "y": 33.41
    },
    {
        "id": "i62",
        "x": 50.15,
        "y": 33.05
    },
    {
        "id": "i63",
        "x": 85.56,
        "y": 51.05
    },
    {
        "id": "i64",
        "x": 80.96,
        "y": 53.51
    },
    {
        "id": "i65",
        "x": 11.33,
        "y": 36.01
    },
    {
        "id": "i66",
        "x": 31.11,
        "y": 54.02
    },
    {
        "id": "i67",
        "x": 25.78,
        "y": 46.9
    },
    {
        "id": "i68",
        "x": 40,
        "y": 33.69
    },
    {
        "id": "i69",
        "x": 64.89,
        "y": 54.17
    },
    {
        "id": "i70",
        "x": 56.44,
        "y": 46.94
    },
    {
        "id": "i71",
        "x": 57.02,
        "y": 22.7
    },
    {
        "id": "i72",
        "x": 51.66,
        "y": 36.87
    },
    {
        "id": "i73",
        "x": 47.13,
        "y": 38.33
    },
    {
        "id": "i74",
        "x": 47.53,
        "y": 35.91
    }
];

let EDGES = [
    {
        "from": "i11",
        "to": "i57",
        "weight": 44
    },
    {
        "from": "i57",
        "to": "i56",
        "weight": 47
    },
    {
        "from": "i56",
        "to": "i55",
        "weight": 38
    },
    {
        "from": "i55",
        "to": "i22",
        "weight": 13
    },
    {
        "from": "i55",
        "to": "i53",
        "weight": 15
    },
    {
        "from": "i14",
        "to": "b12",
        "weight": 43
    },
    {
        "from": "b3",
        "to": "i14",
        "weight": 57
    },
    {
        "from": "motorpool_419",
        "to": "i14",
        "weight": 36
    },
    {
        "from": "i14",
        "to": "i13",
        "weight": 32
    },
    {
        "from": "motorpool_419",
        "to": "waste_management_facility_9175",
        "weight": 24
    },
    {
        "from": "i13",
        "to": "waste_management_facility_9175",
        "weight": 15
    },
    {
        "from": "i13",
        "to": "i12",
        "weight": 5
    },
    {
        "from": "i12",
        "to": "i3",
        "weight": 56
    },
    {
        "from": "i68",
        "to": "i3",
        "weight": 7
    },
    {
        "from": "b5",
        "to": "i68",
        "weight": 44
    },
    {
        "from": "i17",
        "to": "b5",
        "weight": 45
    },
    {
        "from": "i23",
        "to": "b5",
        "weight": 54
    },
    {
        "from": "i15",
        "to": "i17",
        "weight": 37
    },
    {
        "from": "i15",
        "to": "i14",
        "weight": 28
    },
    {
        "from": "b12",
        "to": "i65",
        "weight": 54
    },
    {
        "from": "i65",
        "to": "b3",
        "weight": 7
    },
    {
        "from": "i15",
        "to": "i16",
        "weight": 34
    },
    {
        "from": "i16",
        "to": "i5",
        "weight": 30
    },
    {
        "from": "b7",
        "to": "i5",
        "weight": 26
    },
    {
        "from": "b7",
        "to": "i25",
        "weight": 50
    },
    {
        "from": "i67",
        "to": "i16",
        "weight": 8
    },
    {
        "from": "i67",
        "to": "i4",
        "weight": 35
    },
    {
        "from": "i4",
        "to": "i21",
        "weight": 22
    },
    {
        "from": "i21",
        "to": "b10",
        "weight": 26
    },
    {
        "from": "i4",
        "to": "i66",
        "weight": 20
    },
    {
        "from": "i66",
        "to": "i18",
        "weight": 40
    },
    {
        "from": "i18",
        "to": "i19",
        "weight": 26
    },
    {
        "from": "i18",
        "to": "i7",
        "weight": 34
    },
    {
        "from": "i7",
        "to": "i20",
        "weight": 26
    },
    {
        "from": "i19",
        "to": "b8",
        "weight": 26
    },
    {
        "from": "b8",
        "to": "i20",
        "weight": 13
    },
    {
        "from": "b8",
        "to": "i29",
        "weight": 12
    },
    {
        "from": "b8",
        "to": "i30",
        "weight": 13
    },
    {
        "from": "b9",
        "to": "i30",
        "weight": 12
    },
    {
        "from": "i10",
        "to": "i7",
        "weight": 32
    },
    {
        "from": "i8",
        "to": "i10",
        "weight": 15
    },
    {
        "from": "i8",
        "to": "i9",
        "weight": 28
    },
    {
        "from": "i11",
        "to": "i1",
        "weight": 12
    },
    {
        "from": "i1",
        "to": "i2",
        "weight": 10
    },
    {
        "from": "b2",
        "to": "greenhouse_1_6189",
        "weight": 5
    },
    {
        "from": "b2",
        "to": "i1",
        "weight": 5
    },
    {
        "from": "greenhouse_1_6189",
        "to": "i2",
        "weight": 16
    },
    {
        "from": "i2",
        "to": "i49",
        "weight": 120
    },
    {
        "from": "i49",
        "to": "b4",
        "weight": 5
    },
    {
        "from": "i49",
        "to": "i48",
        "weight": 20
    },
    {
        "from": "i54",
        "to": "i53",
        "weight": 32
    },
    {
        "from": "i53",
        "to": "i51",
        "weight": 35
    },
    {
        "from": "i51",
        "to": "i50",
        "weight": 31
    },
    {
        "from": "i50",
        "to": "i54",
        "weight": 32
    },
    {
        "from": "i54",
        "to": "i1",
        "weight": 95
    },
    {
        "from": "i23",
        "to": "i22",
        "weight": 13
    },
    {
        "from": "i23",
        "to": "i24",
        "weight": 38
    },
    {
        "from": "i24",
        "to": "i25",
        "weight": 14
    },
    {
        "from": "i26",
        "to": "i25",
        "weight": 15
    },
    {
        "from": "i28",
        "to": "i26",
        "weight": 38
    },
    {
        "from": "b10",
        "to": "i28",
        "weight": 50
    },
    {
        "from": "i28",
        "to": "i29",
        "weight": 32
    },
    {
        "from": "i29",
        "to": "i30",
        "weight": 11
    },
    {
        "from": "i27",
        "to": "i29",
        "weight": 40
    },
    {
        "from": "i26",
        "to": "i27",
        "weight": 53
    },
    {
        "from": "i70",
        "to": "i26",
        "weight": 40
    },
    {
        "from": "i70",
        "to": "i27",
        "weight": 42
    },
    {
        "from": "i70",
        "to": "i6",
        "weight": 40
    },
    {
        "from": "i27",
        "to": "i6",
        "weight": 53
    },
    {
        "from": "i27",
        "to": "i69",
        "weight": 40
    },
    {
        "from": "i69",
        "to": "i6",
        "weight": 55
    },
    {
        "from": "i6",
        "to": "i44",
        "weight": 20
    },
    {
        "from": "i44",
        "to": "i52",
        "weight": 41
    },
    {
        "from": "i52",
        "to": "i24",
        "weight": 40
    },
    {
        "from": "boys_dormitory_1723",
        "to": "i44",
        "weight": 39
    },
    {
        "from": "boys_dormitory_1723",
        "to": "i47",
        "weight": 36
    },
    {
        "from": "i50",
        "to": "i47",
        "weight": 65
    },
    {
        "from": "boys_dormitory_1723",
        "to": "i46",
        "weight": 42
    },
    {
        "from": "i48",
        "to": "i46",
        "weight": 26
    },
    {
        "from": "i46",
        "to": "i45",
        "weight": 46
    },
    {
        "from": "b6",
        "to": "i45",
        "weight": 7
    },
    {
        "from": "i45",
        "to": "i63",
        "weight": 7
    },
    {
        "from": "i43",
        "to": "i64",
        "weight": 15
    },
    {
        "from": "i64",
        "to": "i63",
        "weight": 45
    },
    {
        "from": "i43",
        "to": "multipurpose_building_2682",
        "weight": 7
    },
    {
        "from": "multipurpose_building_2682",
        "to": "girls_dormitory_1323",
        "weight": 23
    },
    {
        "from": "girls_dormitory_1323",
        "to": "i42",
        "weight": 7
    },
    {
        "from": "i69",
        "to": "i42",
        "weight": 33
    },
    {
        "from": "i31",
        "to": "i27",
        "weight": 26
    },
    {
        "from": "i30",
        "to": "i31",
        "weight": 17
    },
    {
        "from": "i27",
        "to": "i33",
        "weight": 26
    },
    {
        "from": "i32",
        "to": "i31",
        "weight": 21
    },
    {
        "from": "i32",
        "to": "i33",
        "weight": 21
    },
    {
        "from": "i37",
        "to": "i31",
        "weight": 39
    },
    {
        "from": "i8",
        "to": "i37",
        "weight": 17
    },
    {
        "from": "i37",
        "to": "i36",
        "weight": 21
    },
    {
        "from": "i35",
        "to": "i36",
        "weight": 21
    },
    {
        "from": "b11",
        "to": "i36",
        "weight": 19
    },
    {
        "from": "b11",
        "to": "i32",
        "weight": 19
    },
    {
        "from": "i35",
        "to": "i58",
        "weight": 7
    },
    {
        "from": "i33",
        "to": "i34",
        "weight": 7
    },
    {
        "from": "i33",
        "to": "i35",
        "weight": 39
    },
    {
        "from": "i9",
        "to": "i38",
        "weight": 10
    },
    {
        "from": "i38",
        "to": "b14",
        "weight": 25
    },
    {
        "from": "i9",
        "to": "i39",
        "weight": 64
    },
    {
        "from": "b14",
        "to": "b15",
        "weight": 30
    },
    {
        "from": "b15",
        "to": "i39",
        "weight": 25
    },
    {
        "from": "i39",
        "to": "guest_house_4486",
        "weight": 20
    },
    {
        "from": "i39",
        "to": "i40",
        "weight": 35
    },
    {
        "from": "b13",
        "to": "i40",
        "weight": 8
    },
    {
        "from": "i40",
        "to": "sports_complex_1299",
        "weight": 47
    },
    {
        "from": "sports_complex_1299",
        "to": "i34",
        "weight": 42
    },
    {
        "from": "i34",
        "to": "i58",
        "weight": 40
    },
    {
        "from": "i58",
        "to": "i39",
        "weight": 19
    },
    {
        "from": "i3",
        "to": "i59",
        "weight": 62
    },
    {
        "from": "i59",
        "to": "i60",
        "weight": 37
    },
    {
        "from": "i60",
        "to": "i11",
        "weight": 7
    },
    {
        "from": "b1",
        "to": "i71",
        "weight": 9
    },
    {
        "from": "i61",
        "to": "i3",
        "weight": 27
    },
    {
        "from": "i61",
        "to": "i22",
        "weight": 74
    },
    {
        "from": "i62",
        "to": "i61",
        "weight": 20
    },
    {
        "from": "i62",
        "to": "i57",
        "weight": 80
    },
    {
        "from": "i34",
        "to": "i69",
        "weight": 15
    },
    {
        "from": "covered_parking_7104",
        "to": "i42",
        "weight": 9
    },
    {
        "from": "i41",
        "to": "covered_parking_7104",
        "weight": 6
    },
    {
        "from": "i41",
        "to": "sports_complex_1299",
        "weight": 6
    },
    {
        "from": "i42",
        "to": "i43",
        "weight": 11
    },
    {
        "from": "i34",
        "to": "i41",
        "weight": 33
    },
    {
        "from": "b16",
        "to": "i9",
        "weight": 29
    },
    {
        "from": "i30",
        "to": "i10",
        "weight": 41
    },
    {
        "from": "power_house_8361",
        "to": "i12",
        "weight": 7
    },
    {
        "from": "i1",
        "to": "i71",
        "weight": 25
    },
    {
        "from": "i51",
        "to": "i52",
        "weight": 11
    },
    {
        "from": "administrative_building_6534",
        "to": "i52",
        "weight": 9
    },
    {
        "from": "administrative_building_6534",
        "to": "i70",
        "weight": 5
    },
    {
        "from": "waste_management_facility_9175",
        "to": "power_house_8361",
        "weight": 7
    },
    {
        "from": "i32",
        "to": "i27",
        "weight": 9
    },
    {
        "from": "i47",
        "to": "i48",
        "weight": 19
    },
    {
        "from": "b10",
        "to": "i19",
        "weight": 13
    },
    {
        "from": "b9",
        "to": "i20",
        "weight": 19
    },
    {
        "from": "b17",
        "to": "i27",
        "weight": 21
    },
    {
        "from": "b17",
        "to": "i70",
        "weight": 21
    },
    {
        "from": "b2",
        "to": "i71",
        "weight": 13
    }
];
const campusData = {
    "Administration Building": {
        "First Floor": [
            "Exhibit Area",
            "Registrar's Office",
            "Office of the Student Services Division (SSD) Chief",
            "Budget and Accounting Office",
            "Property Office",
            "Procurement Office",
            "Cashier Office",
            "Child Minding Room"
        ],
        "Second Floor": [
            "Office of the Campus Director (OCD)",
            "OCD Conference Room",
            "Quality Management System Office",
            "Records Office",
            "Information Technology Unit (ITU) Office",
            "Human Resource Management Office",
            "General Services Management Unit (GSMU) Office",
            "Office of the Finance and Administrative Division (FAD) Chief"
        ]
    },

    "Academic Building 1 (ASTB)": {
        "First Floor": [
            "ASTB Lobby",
            "Computer Laboratory 4",
            "Management Information System (MIS) Office",
            "Office of the Curriculum and Instruction Division (CID) Chief",
            "CID Conference Room",
            "COA Office",
            "Learning Resource Center (LRC) / Mac Room",
            "12-Alpha", "12-Omega",
            "11-Curie", "11-Mendel", "10-Photon"
        ],
        "Second Floor": [
            "Computer Laboratory 1",
            "Computer Laboratory 2",
            "Computer Laboratory 3",
            "Technology Transfer and Licensing Office",
            "Fabrication Laboratory (FabLab)",
            "11-Newton", "12-Delta",
            "Special Equipment Room",
            "Science Laboratory Stock Room",
            "Technology Unit Faculty Room",
            "Computer Science Unit Faculty Room",
            "Mathematics Unit Faculty Room",
            "Physics Unit Faculty Room",
            "Filipino Unit Faculty Room"
        ],
        "Third Floor": [
            "Science Laboratory Office",
            "Chemistry Laboratory 1",
            "Chemistry Laboratory 2",
            "Molecular Biology Laboratory (Lab 3)",
            "Biodiversity Laboratory (Lab 4)",
            "Science Laboratory Stock Room",
            "10-Photon", "11-Dalton", "12-Sigma",
            "Biology Unit Faculty Room",
            "Chemistry Unit Faculty Room",
            "Research and Integrated Science Faculty Room"
        ],
        "Fourth Floor": [
            "Auditorium",
            "Library",
            "Physics Laboratory 1",
            "Physics Laboratory 2",
            "Physics Laboratory 3",
            "Hybrid Room",
            "Lecture Room",
            "Dark Room"
        ],
        "Fifth Floor": [
            "Planetarium"
        ]
    },

    "Academic Building 2": {
        "First Floor": [
            "Humanities Faculty Room",
            "7-Diamond",
            "10-Electron"
        ],
        "Second Floor": [
            "7-Emerald",
            "7-Ruby",
            "10-Graviton",
            "10-Boson"
        ],
        "Third Floor": [
            "Audio-Visual Room (AVR)"
        ]
    },

    "Academic Building 3": {
        "First Floor": [
            "Clinic",
            "7-Sapphire",
            "8-Camia",
            "9-Beryllium",
            "9-Cesium"
        ],
        "Second Floor": [
            "8-Dahlia",
            "9-Lithium",
            "8-Adelfa",
            "8-Sampaguita",
            "9-Barium"
        ]
    },

    "Multipurpose Gymnasium": {
        "First Floor": [
            "Gymnasium",
            "PEHM Unit Faculty Room",
            "Guidance Office",
            "Discipline Office",
            "ALA Office",
            "GSMU Stock Room",
            "Water Refilling Station"
        ],
        "Second Floor": [
            "Mezzanine",
            "Radio Booth",
            "Wellness Area",
            "Dressing Room",
            "Stock Room"
        ]
    }
};