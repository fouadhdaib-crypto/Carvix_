<?php

namespace Tests\Unit;

use App\Support\PartSearchDictionary;
use PHPUnit\Framework\TestCase;

class PartSearchDictionaryTest extends TestCase
{
    public function test_it_recognizes_workshop_arabic_and_specific_parts(): void
    {
        $this->assertSame('gasket', PartSearchDictionary::find('بدي كاسكيت سيارة هونداي'));
        $this->assertSame('head_gasket', PartSearchDictionary::find('كاسكيت الرأس تويوتا'));
        $this->assertSame('oil_filter', PartSearchDictionary::find('فلتر الزيت لسيارة تويوتا'));
        $this->assertSame('brake_pad', PartSearchDictionary::find('BMW brake pads'));
        $this->assertNull(PartSearchDictionary::find('BMW'));
    }
}
