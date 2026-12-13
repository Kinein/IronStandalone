# Brackenford and Understone creature LODs

Each directory contains a Blender file with a shared rig and two independently loadable GLBs. The original high-detail files stay in the top-level Brackenford and Understone directories.

## Blender

Open a file named `*-LODs.blend`. Choose **Nearby** or **Distant** in the View Layer menu at the top right. Both layers follow the same armature. Toggle viewport overlays to pose the rig, and use rendered shading to check the surface materials. The Text Editor contains the posing guide.

## Game assets

Use [manifest.json](manifest.json) to resolve paths relative to this directory. The two GLBs for each creature share joint order, inverse bind matrices and any existing stance clip. Each exports a single skinned mesh and material with up to four bone influences per vertex. Keep `COLOR_0` enabled. Sallow Lynx also uses a packed base color texture for the spots. Blender lighting and procedural surface effects are specific to the Blender files.

Choose one mesh at a time in the game and keep the pose and animation time when switching. The game controls switching distances. These assets do not set a camera threshold.

## Triangle counts

Counts include all visible creature geometry and exclude the studio and rig controls. Gorse Adder and Lime Snail retain their original triangle counts nearby. Toxic Lime Snail is counted separately as a variant.

### Brackenford

| Blender file | Original | Nearby GLB | Distant GLB |
| --- | ---: | ---: | ---: |
| [Briar Boar](Brackenford/Briar-Boar/Briar-Boar-LODs.blend) | 13,316 | [4,500](Brackenford/Briar-Boar/Briar-Boar-Nearby.glb) | [2,198](Brackenford/Briar-Boar/Briar-Boar-Distant.glb) |
| [Burrtail Hare](Brackenford/Burrtail-Hare/Burrtail-Hare-LODs.blend) | 11,330 | [3,880](Brackenford/Burrtail-Hare/Burrtail-Hare-Nearby.glb) | [2,030](Brackenford/Burrtail-Hare/Burrtail-Hare-Distant.glb) |
| [Copperbill Goose](Brackenford/Copperbill-Goose/Copperbill-Goose-LODs.blend) | 8,836 | [3,256](Brackenford/Copperbill-Goose/Copperbill-Goose-Nearby.glb) | [1,906](Brackenford/Copperbill-Goose/Copperbill-Goose-Distant.glb) |
| [Gorse Adder](Brackenford/Gorse-Adder/Gorse-Adder-LODs.blend) | 4,196 | [4,196](Brackenford/Gorse-Adder/Gorse-Adder-Nearby.glb) | [2,018](Brackenford/Gorse-Adder/Gorse-Adder-Distant.glb) |
| [Hedgerow Moth](Brackenford/Hedgerow-Moth/Hedgerow-Moth-LODs.blend) | 18,664 | [5,828](Brackenford/Hedgerow-Moth/Hedgerow-Moth-Nearby.glb) | [2,778](Brackenford/Hedgerow-Moth/Hedgerow-Moth-Distant.glb) |
| [Meadow Moose](Brackenford/Meadow-Moose/Meadow-Moose-LODs.blend) | 7,070 | [2,910](Brackenford/Meadow-Moose/Meadow-Moose-Nearby.glb) | [1,830](Brackenford/Meadow-Moose/Meadow-Moose-Distant.glb) |
| [Old Mill Aurochs](Brackenford/Old-Mill-Aurochs/Old-Mill-Aurochs-LODs.blend) | 11,910 | [4,302](Brackenford/Old-Mill-Aurochs/Old-Mill-Aurochs-Nearby.glb) | [2,234](Brackenford/Old-Mill-Aurochs/Old-Mill-Aurochs-Distant.glb) |
| [Sallow Lynx](Brackenford/Sallow-Lynx/Sallow-Lynx-LODs.blend) | 21,092 | [5,854](Brackenford/Sallow-Lynx/Sallow-Lynx-Nearby.glb) | [2,494](Brackenford/Sallow-Lynx/Sallow-Lynx-Distant.glb) |
| [Sickle Weasel](Brackenford/Sickle-Weasel/Sickle-Weasel-LODs.blend) | 8,842 | [3,218](Brackenford/Sickle-Weasel/Sickle-Weasel-Nearby.glb) | [1,948](Brackenford/Sickle-Weasel/Sickle-Weasel-Distant.glb) |
| [Thistle Ram](Brackenford/Thistle-Ram/Thistle-Ram-LODs.blend) | 16,118 | [5,318](Brackenford/Thistle-Ram/Thistle-Ram-Nearby.glb) | [2,760](Brackenford/Thistle-Ram/Thistle-Ram-Distant.glb) |

### Understone

| Blender file | Original | Nearby GLB | Distant GLB |
| --- | ---: | ---: | ---: |
| [Basalt Basilisk](Understone/Basalt-Basilisk/Basalt-Basilisk-LODs.blend) | 22,094 | [5,798](Understone/Basalt-Basilisk/Basalt-Basilisk-Nearby.glb) | [2,586](Understone/Basalt-Basilisk/Basalt-Basilisk-Distant.glb) |
| [Copper Maw](Understone/Copper-Maw/Copper-Maw-LODs.blend) | 7,678 | [2,900](Understone/Copper-Maw/Copper-Maw-Nearby.glb) | [1,910](Understone/Copper-Maw/Copper-Maw-Distant.glb) |
| [Dust Mole](Understone/Dust-Mole/Dust-Mole-LODs.blend) | 9,190 | [3,328](Understone/Dust-Mole/Dust-Mole-Nearby.glb) | [2,020](Understone/Dust-Mole/Dust-Mole-Distant.glb) |
| [Echo Mantis](Understone/Echo-Mantis/Echo-Mantis-LODs.blend) | 10,888 | [3,728](Understone/Echo-Mantis/Echo-Mantis-Nearby.glb) | [2,060](Understone/Echo-Mantis/Echo-Mantis-Distant.glb) |
| [Faultback Behemoth](Understone/Faultback-Behemoth/Faultback-Behemoth-LODs.blend) | 16,650 | [5,540](Understone/Faultback-Behemoth/Faultback-Behemoth-Nearby.glb) | [2,726](Understone/Faultback-Behemoth/Faultback-Behemoth-Distant.glb) |
| [Flint Cricket](Understone/Flint-Cricket/Flint-Cricket-LODs.blend) | 11,444 | [3,950](Understone/Flint-Cricket/Flint-Cricket-Nearby.glb) | [2,108](Understone/Flint-Cricket/Flint-Cricket-Distant.glb) |
| [Kiln Gecko](Understone/Kiln-Gecko/Kiln-Gecko-LODs.blend) | 14,174 | [5,008](Understone/Kiln-Gecko/Kiln-Gecko-Nearby.glb) | [2,614](Understone/Kiln-Gecko/Kiln-Gecko-Distant.glb) |
| [Lime Snail](Understone/Lime-Snail/Lime-Snail-LODs.blend) | 3,846 | [3,846](Understone/Lime-Snail/Lime-Snail-Nearby.glb) | [1,930](Understone/Lime-Snail/Lime-Snail-Distant.glb) |
| [Scree Spider](Understone/Scree-Spider/Scree-Spider-LODs.blend) | 16,434 | [5,460](Understone/Scree-Spider/Scree-Spider-Nearby.glb) | [2,420](Understone/Scree-Spider/Scree-Spider-Distant.glb) |
| [Shard Centipede](Understone/Shard-Centipede/Shard-Centipede-LODs.blend) | 12,128 | [4,150](Understone/Shard-Centipede/Shard-Centipede-Nearby.glb) | [2,478](Understone/Shard-Centipede/Shard-Centipede-Distant.glb) |

### Understone variant

| Blender file | Original | Nearby GLB | Distant GLB |
| --- | ---: | ---: | ---: |
| [Toxic Lime Snail](Understone/Toxic-Lime-Snail/Toxic-Lime-Snail-LODs.blend) | 10,064 | [3,620](Understone/Toxic-Lime-Snail/Toxic-Lime-Snail-Nearby.glb) | [1,930](Understone/Toxic-Lime-Snail/Toxic-Lime-Snail-Distant.glb) |
