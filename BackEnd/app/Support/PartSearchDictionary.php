<?php

namespace App\Support;

class PartSearchDictionary
{
    // Specific phrases precede general ones.
    public const PARTS = [
        'head_gasket' => ['head gasket', 'headgasket', 'كاسكيت الراس', 'جوان الراس', 'وجه الراس'],
        'oil_filter' => ['oil filter', 'oil filters', 'فلتر زيت', 'فلتر الزيت', 'فيلتر زيت', 'مرشح الزيت', 'فلترزيت'],
        'air_filter' => ['air filter', 'air filters', 'فلتر هوا', 'فلتر هواء', 'فلتر الهواء', 'مرشح الهواء'],
        'brake_pad' => ['brake pad', 'brake pads', 'فحمات', 'تيل فرامل', 'سفايف', 'بريكات'],
        'spark_plug' => ['spark plug', 'spark plugs', 'بواجي', 'بوجيهات'],
        'gasket' => ['gasket', 'gaskets', 'كاسكيت', 'جاسكيت', 'جازكيت', 'قاسكيت', 'جوان'],
        'radiator' => ['radiator', 'رديتر', 'راديتر'],
        'alternator' => ['alternator', 'دينمو', 'دينمو الشحن'],
        'oil_pump' => ['oil pump', 'طرمبة زيت', 'مضخة الزيت'],
    ];

    public const CATALOG_ALIASES = [
        'head_gasket' => ['head gasket', 'headgasket', 'كاسكيت الراس', 'جوان الراس', 'وجه الراس'],
        'oil_filter' => ['oil filter', 'oil fillter', 'فلتر زيت', 'فلتر الزيت', 'مرشح الزيت'],
        'air_filter' => ['air filter', 'فلتر هوا', 'فلتر الهواء', 'مرشح الهواء'],
        'brake_pad' => ['brake pad', 'brakepad', 'فحمات', 'تيل فرامل', 'سفايف'],
        'spark_plug' => ['spark plug', 'sparkplug', 'بواجي', 'بوجيهات'],
        'gasket' => ['gasket', 'كاسكيت', 'جاسكيت', 'جازكيت', 'جوان'],
        'radiator' => ['radiator', 'رديتر', 'راديتر'],
        'alternator' => ['alternator', 'دينمو'],
        'oil_pump' => ['oil pump', 'طرمبة زيت', 'مضخة الزيت'],
    ];

    private static function normalize(string $value): string
    {
        $value = str_replace(['أ', 'إ', 'آ', 'ى', 'ة', 'ـ'], ['ا', 'ا', 'ا', 'ي', 'ه', ''], mb_strtolower($value));
        return trim(preg_replace('/[\x{064B}-\x{065F}]/u', '', $value));
    }

    public static function find(string $query): ?string
    {
        $query = self::normalize($query);
        foreach (self::PARTS as $key => $aliases) {
            foreach ($aliases as $alias) {
                $pattern = '/(?<![\p{L}\p{N}])'.preg_quote(self::normalize($alias), '/').'(?![\p{L}\p{N}])/u';
                if (preg_match($pattern, $query)) {
                    return $key;
                }
            }
        }
        return null;
    }
}
