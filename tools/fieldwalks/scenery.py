"""Make an environment-only library from the saved master, without rebuilding the game."""
from pathlib import Path
import sys

import bpy

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[1] / "local-specs" / "aldmere-detail"
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE))
from publish import pack_glb

# Front to back. Keep the small kit pieces easy to frame independently.
ROWS = {
    "01 · Meadow and water plants": "Daisy Poppy Foxglove Foxbells WoodSorrel Lily Frond RoyalFern Sprig Bough",
    "02 · Market goods": "Basket Barrel Crate Indigo Jug Lantern Glass Swallow Pennon",
    "03 · Riverbanks": "MillRail Wingpost BankStone Boulder Moss Lichen Step Spray Shelves",
    "04 · Market and mill": "Fruit Goldsmith GatePier Lancet Wheel RaceWall",
    "05 · Village": "Miller Cottage Span Tenement Belfry",
    "06 · Woodland": "SilverBirch Crown HillOak WaysideOak Buttress ArchingRoot Ancient CrownBough GroveFir Cypress",
    "07 · Wing Hill": "Monument HillRuins HillFragments Ridge",
    "08 · High ward": "CrownKeep KingRoad WardTower WardHouse WardWall",
    "09 · Ledges and field margins": "Scarp WindOak Meadow Hedgerow Grist Thistle",
    "10 · Castle and festival": "Donjon BellSpire Mantlet SlateDormer PosyBox Festival Cartouche Apothecary Parterre",
    "11 · Falls and undergrowth": "Hemlock LicoriceFern Linden Cascade Ripple",
    "12 · Wheelhouse and guild": "Flue WheelBay Trellis Oriel LanternArm Brocade",
    "13 · Riverbank": "RootFan Haircap MercyBell Scree",
    "14 · The cedar ford": "Skerry FordSlab PillowRock MotherCedar ForkedElm",
    "15 · Cedar post": "PackBridge CedarStair CedarPost Pigeonholes MailScrip QuillArm",
    "16 · The orchard wall": "Russet CiderCart Windfalls Drystone PippinStep PostHouse PostGable Peal",
    "17 · Signal court": "SignalTower HourLance MinuteLance Loggia VelvetAwning CourierFlag KingStair BellWinch",
    "18 · The north road": "HighRoad Dovecote Hayrick Spelt",
    "19 · Across the valley": "FarCottage FarWardHouse FarWardWall FarLantern FarCypress FarHedgerow FarSpelt",
    "20 · Distant riverbank": "FarBankStone FarHaircap FarMercyBell FarRoyalFern FarLicoriceFern",
    "21 · Distant oaks": "FarWindOak FarWaysideOak FarHillOak",
    "22 · Bakers’ Row": "Bakehouse BreadWindow BreadBracket LoafSign",
    "23 · The night post": "NightSkiff Landing Dray Paydirt",
    "24 · Water Gate": "WaterGate Quayside Embankment Crook Mooring Garden PierBase LockStair",
    "25 · The gatherer’s path": "Wayleaf Bramble BandedAlder",
    "26 · The west lookout": "WindRose WestDial StarGlobe SilkGate Quatrefoil LampPier GardenSeat",
}


def export():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    names = [name for row in ROWS.values() for name in row.split()]
    with bpy.data.libraries.load(str(HERE / "Field-Walks.blend"), link=False) as (source, target):
        missing = set(names) - set(source.objects)
        if missing:
            raise ValueError(f"Missing field props {sorted(missing)}")
        target.objects = names
    objects = {obj.name: obj for obj in target.objects}
    depth = 0
    for label, row in ROWS.items():
        group = bpy.data.collections.new(label)
        bpy.context.scene.collection.children.link(group)
        width = 0
        back = depth
        for name in row.split():
            obj = objects[name]
            group.objects.link(obj)
            if name == "Glass":
                obj.location = objects["Lantern"].location
                continue
            x, y, z = zip(*obj.bound_box)
            obj.location = (width - min(x), depth - min(y), -min(z))
            back = max(back, obj.location.y + max(y))
            width += max(x) - min(x) + 1
        for obj in group.objects:
            obj.location.x -= (width - 1) / 2
        depth = back + 1.5
    for area in bpy.context.screen.areas:
        if area.type == "VIEW_3D":
            view = area.spaces.active
            view.shading.color_type = "VERTEX"
            view.overlay.show_overlays = False
            view.region_3d.view_location = (0, depth * .44, 3)
            view.region_3d.view_distance = 55
    bpy.context.view_layer.update()
    OUT.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT / "Aldmere-Scenery.blend"), compress=True)
    (OUT / "Aldmere-Scenery.glb").write_bytes(pack_glb())


if __name__ == "__main__":
    export()
